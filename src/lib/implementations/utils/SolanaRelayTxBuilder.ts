import type { SolanaAccountAddress } from "@1shotapi/ows-types";
import {
  address,
  appendTransactionMessageInstructions,
  compileTransactionMessage,
  createNoopSigner,
  createTransactionMessage,
  decompileTransactionMessage,
  getCompiledTransactionMessageDecoder,
  getCompiledTransactionMessageEncoder,
  isSignerRole,
  isWritableRole,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  type Address,
  type Blockhash,
  type Instruction,
} from "@solana/kit";
import {
  COMPUTE_BUDGET_PROGRAM_ADDRESS,
  ComputeBudgetInstruction,
  getSetComputeUnitLimitInstruction,
  getSetComputeUnitLimitInstructionDataDecoder,
  getSetComputeUnitPriceInstruction,
  getSetComputeUnitPriceInstructionDataDecoder,
  identifyComputeBudgetInstruction,
} from "@solana-program/compute-budget";
import { SYSTEM_PROGRAM_ADDRESS } from "@solana-program/system";
import { getTransferCheckedInstruction } from "@solana-program/token";

import type { ISolanaRelayerCapabilities } from "../../interfaces/data/IOneshotRelayerRepository";
import type {
  ISolanaRelayCompileParams,
  ISolanaRelayDraft,
  ISolanaRelayTxBuilder,
} from "../../interfaces/utils/ISolanaRelayTxBuilder";
import { ESolanaRelayBlocker } from "../../types/enum/ESolanaRelayBlocker";
import { SolanaRelayBlockedError } from "../../types/error";

import { SOLANA_TX_MAX_INSTRUCTIONS } from "./SolanaTxUtils";

/** Wire size limit for legacy and version 0 transactions. */
const SOLANA_MAX_TRANSACTION_SIZE_BYTES = 1232;
const SIGNATURE_SIZE_BYTES = 64;

/**
 * Priority fee (micro-lamports per compute unit) when the transaction sets
 * none. Small: the relayer's minimum fee covers it many times over.
 */
const DEFAULT_COMPUTE_UNIT_PRICE = 1000n;

const SYSTEM_ADVANCE_NONCE_DISCRIMINATOR = 4;

export class SolanaRelayTxBuilder implements ISolanaRelayTxBuilder {
  draftFromInstructions(
    owner: SolanaAccountAddress,
    instructions: readonly Instruction[],
  ): ISolanaRelayDraft {
    return this.draft(0, owner, instructions);
  }

  draftFromHostMessage(
    owner: SolanaAccountAddress,
    messageBytes: Uint8Array,
    capabilities: ISolanaRelayerCapabilities,
  ): ISolanaRelayDraft {
    const compiled =
      getCompiledTransactionMessageDecoder().decode(messageBytes);
    if (compiled.version !== "legacy" && compiled.version !== 0) {
      throw new SolanaRelayBlockedError(ESolanaRelayBlocker.UnsupportedVersion);
    }
    if (
      "addressTableLookups" in compiled &&
      (compiled.addressTableLookups?.length ?? 0) > 0
    ) {
      throw new SolanaRelayBlockedError(ESolanaRelayBlocker.LookupTables);
    }

    const { instructions } = decompileTransactionMessage(compiled);

    const reserved = new Set<Address>([
      address(capabilities.feePayer),
      ...capabilities.tokens.map((token) =>
        address(token.feeReceiverTokenAccount),
      ),
    ]);
    for (const instruction of instructions) {
      if (this.isAdvanceNonce(instruction)) {
        throw new SolanaRelayBlockedError(ESolanaRelayBlocker.DurableNonce);
      }
      if (
        reserved.has(instruction.programAddress) ||
        instruction.accounts?.some((account) => reserved.has(account.address))
      ) {
        throw new SolanaRelayBlockedError(ESolanaRelayBlocker.ReservedAccount);
      }
    }

    return this.draft(compiled.version, owner, instructions);
  }

  compile(
    draft: ISolanaRelayDraft,
    params: ISolanaRelayCompileParams,
  ): Uint8Array {
    const { capabilities, token } = params;
    const { limits } = capabilities;
    if (params.computeUnitLimit > limits.maxComputeUnitLimit) {
      throw new SolanaRelayBlockedError(ESolanaRelayBlocker.ComputeLimit);
    }

    const instructions = [...draft.instructions];
    const added = new Set<number>();
    const place = (index: number | null, instruction: Instruction) => {
      if (index === null) {
        added.add(instructions.push(instruction) - 1);
      } else {
        instructions[index] = instruction;
        added.add(index);
      }
    };

    place(
      draft.limitIndex,
      getSetComputeUnitLimitInstruction({ units: params.computeUnitLimit }),
    );
    const requestedPrice = draft.computeUnitPrice ?? DEFAULT_COMPUTE_UNIT_PRICE;
    place(
      draft.priceIndex,
      getSetComputeUnitPriceInstruction({
        microLamports:
          requestedPrice > limits.maxComputeUnitPrice
            ? limits.maxComputeUnitPrice
            : requestedPrice,
      }),
    );
    place(
      null,
      getTransferCheckedInstruction(
        {
          source: address(params.sourceTokenAccount),
          mint: address(token.mint),
          destination: address(token.feeReceiverTokenAccount),
          // A signer object marks the authority as a required signer. The
          // signature itself comes from the Signing Layer, over the compiled bytes.
          authority: createNoopSigner(address(draft.owner)),
          amount: params.paymentAmount,
          decimals: token.decimals,
        },
        { programAddress: address(token.tokenProgram) },
      ),
    );

    if (instructions.length > SOLANA_TX_MAX_INSTRUCTIONS) {
      throw new SolanaRelayBlockedError(
        ESolanaRelayBlocker.TooManyInstructions,
      );
    }

    const lifetime = {
      blockhash: params.blockhash.blockhash as Blockhash,
      lastValidBlockHeight: params.blockhash.lastValidBlockHeight,
    };
    const feePayer = address(capabilities.feePayer);
    const compiled = compileTransactionMessage(
      draft.version === 0
        ? pipe(
            createTransactionMessage({ version: 0 }),
            (m) => setTransactionMessageFeePayer(feePayer, m),
            (m) => setTransactionMessageLifetimeUsingBlockhash(lifetime, m),
            (m) => appendTransactionMessageInstructions(instructions, m),
          )
        : pipe(
            createTransactionMessage({ version: "legacy" }),
            (m) => setTransactionMessageFeePayer(feePayer, m),
            (m) => setTransactionMessageLifetimeUsingBlockhash(lifetime, m),
            (m) => appendTransactionMessageInstructions(instructions, m),
          ),
    );

    if (compiled.header.numSignerAccounts > limits.maxSignatures) {
      throw new SolanaRelayBlockedError(ESolanaRelayBlocker.TooManySigners);
    }
    const messageBytes = new Uint8Array(
      getCompiledTransactionMessageEncoder().encode(compiled),
    );
    // One byte for the signature count, then the signatures, then the message.
    const wireSize =
      1 +
      compiled.header.numSignerAccounts * SIGNATURE_SIZE_BYTES +
      messageBytes.length;
    if (wireSize > SOLANA_MAX_TRANSACTION_SIZE_BYTES) {
      throw new SolanaRelayBlockedError(ESolanaRelayBlocker.TooLarge);
    }

    this.assertOwnInstructionsUnchanged(draft, added, messageBytes, feePayer);
    return messageBytes;
  }

  protected draft(
    version: "legacy" | 0,
    owner: SolanaAccountAddress,
    instructions: readonly Instruction[],
  ): ISolanaRelayDraft {
    let limitIndex: number | null = null;
    let priceIndex: number | null = null;
    let computeUnitLimit: number | null = null;
    let computeUnitPrice: bigint | null = null;

    instructions.forEach((instruction, index) => {
      if (instruction.programAddress !== COMPUTE_BUDGET_PROGRAM_ADDRESS) return;
      const data = instruction.data ?? new Uint8Array();
      let kind: ComputeBudgetInstruction;
      try {
        kind = identifyComputeBudgetInstruction({ data });
      } catch {
        throw new SolanaRelayBlockedError(ESolanaRelayBlocker.ComputeBudget);
      }
      switch (kind) {
        case ComputeBudgetInstruction.SetComputeUnitLimit:
          if (limitIndex !== null) {
            throw new SolanaRelayBlockedError(
              ESolanaRelayBlocker.ComputeBudget,
            );
          }
          limitIndex = index;
          computeUnitLimit =
            getSetComputeUnitLimitInstructionDataDecoder().decode(data).units;
          break;
        case ComputeBudgetInstruction.SetComputeUnitPrice:
          if (priceIndex !== null) {
            throw new SolanaRelayBlockedError(
              ESolanaRelayBlocker.ComputeBudget,
            );
          }
          priceIndex = index;
          computeUnitPrice = BigInt(
            getSetComputeUnitPriceInstructionDataDecoder().decode(data)
              .microLamports,
          );
          break;
        case ComputeBudgetInstruction.RequestUnits:
          // Deprecated form that sets both limit and fee; the relayer does not read it.
          throw new SolanaRelayBlockedError(ESolanaRelayBlocker.ComputeBudget);
        default:
          break;
      }
    });

    return {
      version,
      owner,
      instructions,
      limitIndex,
      priceIndex,
      computeUnitLimit,
      computeUnitPrice,
    };
  }

  protected isAdvanceNonce(instruction: Instruction): boolean {
    const data = instruction.data;
    return (
      instruction.programAddress === SYSTEM_PROGRAM_ADDRESS &&
      data !== undefined &&
      data.length >= 4 &&
      new DataView(data.buffer, data.byteOffset, data.byteLength).getUint32(
        0,
        true,
      ) === SYSTEM_ADVANCE_NONCE_DISCRIMINATOR
    );
  }

  /**
   * Safety net: decode what was compiled and check that every instruction the
   * transaction came with is still there, at the same index, with the same
   * program, data and accounts, and that the relayer is the fee payer and
   * appears nowhere else. A failure is a wallet bug, never a user error.
   */
  protected assertOwnInstructionsUnchanged(
    draft: ISolanaRelayDraft,
    added: ReadonlySet<number>,
    messageBytes: Uint8Array,
    feePayer: Address,
  ): void {
    const compiled =
      getCompiledTransactionMessageDecoder().decode(messageBytes);
    if (compiled.staticAccounts[0] !== feePayer) {
      throw new Error("Relayed transaction: the relayer is not the fee payer");
    }
    const rebuilt = decompileTransactionMessage(compiled).instructions;

    for (const instruction of rebuilt) {
      if (
        instruction.programAddress === feePayer ||
        instruction.accounts?.some((account) => account.address === feePayer)
      ) {
        throw new Error(
          "Relayed transaction: an instruction references the fee payer",
        );
      }
    }

    draft.instructions.forEach((original, index) => {
      if (added.has(index)) return;
      const copy = rebuilt[index];
      const originalAccounts = original.accounts ?? [];
      const copyAccounts = copy?.accounts ?? [];
      const sameAccounts =
        originalAccounts.length === copyAccounts.length &&
        originalAccounts.every((account, i) => {
          const other = copyAccounts[i]!;
          return (
            account.address === other.address &&
            (!isSignerRole(account.role) || isSignerRole(other.role)) &&
            (!isWritableRole(account.role) || isWritableRole(other.role))
          );
        });
      if (
        !copy ||
        copy.programAddress !== original.programAddress ||
        !sameBytes(original.data, copy.data) ||
        !sameAccounts
      ) {
        throw new Error(
          `Relayed transaction: instruction ${index} changed during rebuild`,
        );
      }
    });
  }
}

function sameBytes(
  a: ArrayLike<number> | undefined,
  b: ArrayLike<number> | undefined,
): boolean {
  const left = a ?? [];
  const right = b ?? [];
  if (left.length !== right.length) return false;
  for (let i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) return false;
  }
  return true;
}
