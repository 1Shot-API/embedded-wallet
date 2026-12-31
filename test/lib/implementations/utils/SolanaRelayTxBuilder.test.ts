import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  AccountRole,
  address,
  createNoopSigner,
  decompileTransactionMessage,
  getCompiledTransactionMessageDecoder,
  type Instruction,
} from "@solana/kit";
import {
  COMPUTE_BUDGET_PROGRAM_ADDRESS,
  getRequestUnitsInstruction,
  getSetComputeUnitLimitInstruction,
  getSetComputeUnitLimitInstructionDataDecoder,
  getSetComputeUnitPriceInstruction,
  getSetComputeUnitPriceInstructionDataDecoder,
} from "@solana-program/compute-budget";
import { getAdvanceNonceAccountInstruction } from "@solana-program/system";
import {
  getTransferCheckedInstructionDataDecoder,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

import { SolanaRelayTxBuilder } from "@/lib/implementations/utils/SolanaRelayTxBuilder.ts";
import { SolanaTxUtils } from "@/lib/implementations/utils/SolanaTxUtils.ts";
import type { ISolanaRelayDraft } from "@/lib/interfaces/utils/ISolanaRelayTxBuilder.ts";
import { ESolanaRelayBlocker } from "@/lib/types/enum/ESolanaRelayBlocker.ts";
import { SolanaRelayBlockedError } from "@/lib/types/error";

import {
  BLOCKHASH,
  CAPABILITIES,
  FEE_PAYER,
  hostMessage,
  memo,
  OWNER,
  RECIPIENT,
  SOURCE_TOKEN_ACCOUNT,
  transferSol,
  USDC,
} from "../../../fixtures/solana/relay.ts";

const builder = new SolanaRelayTxBuilder();

function compile(
  draft: ISolanaRelayDraft,
  overrides: { paymentAmount?: bigint; computeUnitLimit?: number } = {},
): Uint8Array {
  return builder.compile(draft, {
    capabilities: CAPABILITIES,
    token: USDC,
    sourceTokenAccount: SOURCE_TOKEN_ACCOUNT,
    paymentAmount: overrides.paymentAmount ?? 10_000n,
    computeUnitLimit: overrides.computeUnitLimit ?? 20_000,
    blockhash: BLOCKHASH,
  });
}

function decode(messageBytes: Uint8Array) {
  const compiled = getCompiledTransactionMessageDecoder().decode(messageBytes);
  return {
    compiled,
    instructions: [
      ...decompileTransactionMessage(compiled).instructions,
    ] as Instruction[],
  };
}

function assertBlocked(run: () => unknown, blocker: ESolanaRelayBlocker): void {
  assert.throws(run, (error: unknown) => {
    assert.ok(error instanceof SolanaRelayBlockedError);
    assert.equal(error.blocker, blocker);
    return true;
  });
}

describe("SolanaRelayTxBuilder.compile", () => {
  it("makes the relayer fee payer and appends limit, price and payment", () => {
    const draft = builder.draftFromInstructions(OWNER, [transferSol(5n)]);
    const { compiled, instructions } = decode(compile(draft));

    assert.equal(compiled.staticAccounts[0], FEE_PAYER);
    assert.equal(compiled.header.numSignerAccounts, 2);
    assert.equal(instructions.length, 4);
    assert.deepEqual(
      instructions.map((ix) => ix.programAddress),
      [
        transferSol(5n).programAddress,
        COMPUTE_BUDGET_PROGRAM_ADDRESS,
        COMPUTE_BUDGET_PROGRAM_ADDRESS,
        TOKEN_PROGRAM_ADDRESS,
      ],
    );
    assert.equal(
      getSetComputeUnitLimitInstructionDataDecoder().decode(
        instructions[1]!.data!,
      ).units,
      20_000,
    );
    assert.equal(
      getSetComputeUnitPriceInstructionDataDecoder().decode(
        instructions[2]!.data!,
      ).microLamports,
      1000n,
    );

    const payment = instructions[3]!;
    assert.deepEqual(
      payment.accounts!.map((account) => account.address),
      [SOURCE_TOKEN_ACCOUNT, USDC.mint, USDC.feeReceiverTokenAccount, OWNER],
    );
    const data = getTransferCheckedInstructionDataDecoder().decode(
      payment.data!,
    );
    assert.equal(data.amount, 10_000n);
    assert.equal(data.decimals, 6);
  });

  it("never references the fee payer in an instruction", () => {
    const draft = builder.draftFromInstructions(OWNER, [transferSol(5n)]);
    for (const instruction of decode(compile(draft)).instructions) {
      assert.notEqual(instruction.programAddress, address(FEE_PAYER));
      assert.equal(
        instruction.accounts?.some((a) => a.address === address(FEE_PAYER)) ??
          false,
        false,
      );
    }
  });

  it("leaves the fee payer's signature slot empty and fills the owner's", () => {
    const draft = builder.draftFromInstructions(OWNER, [transferSol(5n)]);
    const messageBytes = compile(draft);
    const wire = Buffer.from(
      new SolanaTxUtils().buildWireTransaction(
        messageBytes,
        OWNER,
        new Uint8Array(64).fill(7),
      ),
      "base64",
    );
    assert.equal(wire[0], 2);
    assert.deepEqual([...wire.subarray(1, 65)], new Array(64).fill(0));
    assert.deepEqual([...wire.subarray(65, 129)], new Array(64).fill(7));
    assert.deepEqual([...wire.subarray(129)], [...messageBytes]);
  });

  it("replaces a host compute budget in place and keeps every host index", () => {
    const host: Instruction[] = [
      memo("first"),
      getSetComputeUnitPriceInstruction({ microLamports: 5_000_000n }),
      transferSol(7n),
      getSetComputeUnitLimitInstruction({ units: 90_000 }),
      memo("last"),
    ];
    const draft = builder.draftFromHostMessage(
      OWNER,
      hostMessage(host),
      CAPABILITIES,
    );
    assert.equal(draft.computeUnitLimit, 90_000);
    assert.equal(draft.computeUnitPrice, 5_000_000n);

    const { instructions } = decode(
      compile(draft, { computeUnitLimit: 90_000 }),
    );
    assert.equal(instructions.length, host.length + 1);
    assert.deepEqual([...instructions[0]!.data!], [...host[0]!.data!]);
    assert.deepEqual([...instructions[2]!.data!], [...host[2]!.data!]);
    assert.deepEqual([...instructions[4]!.data!], [...host[4]!.data!]);
    // The host's price is over the relayer's cap, so it is clamped.
    assert.equal(
      getSetComputeUnitPriceInstructionDataDecoder().decode(
        instructions[1]!.data!,
      ).microLamports,
      CAPABILITIES.limits.maxComputeUnitPrice,
    );
    assert.equal(
      getSetComputeUnitLimitInstructionDataDecoder().decode(
        instructions[3]!.data!,
      ).units,
      90_000,
    );
    assert.equal(instructions[5]!.programAddress, TOKEN_PROGRAM_ADDRESS);
  });

  it("keeps the owner a writable signer for the host's own instructions", () => {
    const draft = builder.draftFromHostMessage(
      OWNER,
      hostMessage([transferSol(7n)], "legacy"),
      CAPABILITIES,
    );
    assert.equal(draft.version, "legacy");
    const { compiled, instructions } = decode(compile(draft));
    assert.equal(compiled.version, "legacy");
    assert.deepEqual(instructions[0]!.accounts, [
      { address: OWNER, role: AccountRole.WRITABLE_SIGNER },
      { address: RECIPIENT, role: AccountRole.WRITABLE },
    ]);
  });

  it("blocks a compute unit limit above the relayer's cap", () => {
    const draft = builder.draftFromInstructions(OWNER, [transferSol(5n)]);
    assertBlocked(
      () => compile(draft, { computeUnitLimit: 400_001 }),
      ESolanaRelayBlocker.ComputeLimit,
    );
  });

  it("blocks when the payment leaves no room under the instruction limit", () => {
    const fits = Array.from({ length: 61 }, () => memo(""));
    assert.doesNotThrow(() =>
      compile(builder.draftFromInstructions(OWNER, fits)),
    );
    assertBlocked(
      () => compile(builder.draftFromInstructions(OWNER, [...fits, memo("")])),
      ESolanaRelayBlocker.TooManyInstructions,
    );
  });

  it("blocks when the result is over the wire size limit", () => {
    const draft = builder.draftFromInstructions(OWNER, [memo("x".repeat(900))]);
    assertBlocked(() => compile(draft), ESolanaRelayBlocker.TooLarge);
  });

  it("blocks more signers than the relayer sponsors", () => {
    const draft = builder.draftFromInstructions(OWNER, [
      memo("a", RECIPIENT),
      memo("b", address(USDC.mint) as never),
    ]);
    assertBlocked(() => compile(draft), ESolanaRelayBlocker.TooManySigners);
  });
});

describe("SolanaRelayTxBuilder.draftFromHostMessage blockers", () => {
  const draft = (instructions: readonly Instruction[]) =>
    builder.draftFromHostMessage(
      OWNER,
      hostMessage(instructions),
      CAPABILITIES,
    );

  it("durable nonce", () => {
    assertBlocked(
      () =>
        draft([
          getAdvanceNonceAccountInstruction({
            nonceAccount: address(RECIPIENT),
            nonceAuthority: createNoopSigner(address(OWNER)),
          }),
          transferSol(1n),
        ]),
      ESolanaRelayBlocker.DurableNonce,
    );
  });

  it("the relayer's fee payer or fee receiver already in the transaction", () => {
    const withAccount = (account: string): Instruction => ({
      programAddress: memo("").programAddress,
      accounts: [{ address: address(account), role: AccountRole.READONLY }],
      data: new Uint8Array(),
    });
    assertBlocked(
      () => draft([withAccount(FEE_PAYER)]),
      ESolanaRelayBlocker.ReservedAccount,
    );
    assertBlocked(
      () => draft([withAccount(USDC.feeReceiverTokenAccount)]),
      ESolanaRelayBlocker.ReservedAccount,
    );
  });

  it("repeated or deprecated compute budget instructions", () => {
    assertBlocked(
      () =>
        draft([
          getSetComputeUnitLimitInstruction({ units: 1 }),
          getSetComputeUnitLimitInstruction({ units: 2 }),
        ]),
      ESolanaRelayBlocker.ComputeBudget,
    );
    assertBlocked(
      () => draft([getRequestUnitsInstruction({ units: 1, additionalFee: 1 })]),
      ESolanaRelayBlocker.ComputeBudget,
    );
  });

  it("address lookup tables", () => {
    // A v0 message with one lookup: prefix, header, one static account,
    // blockhash, no instructions, then one table with one writable index.
    const bytes = new Uint8Array([
      0x80,
      1,
      0,
      0,
      1,
      ...new Uint8Array(32).fill(1),
      ...new Uint8Array(32).fill(2),
      0,
      1,
      ...new Uint8Array(32).fill(3),
      1,
      0,
      0,
    ]);
    assertBlocked(
      () => builder.draftFromHostMessage(OWNER, bytes, CAPABILITIES),
      ESolanaRelayBlocker.LookupTables,
    );
  });
});
