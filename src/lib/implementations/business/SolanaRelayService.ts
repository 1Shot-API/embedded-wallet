import {
  SolanaAddressUtils,
  type UriString,
  type SolanaAccountAddress,
  type SolanaChainId,
} from "@1shotapi/ows-types";
import {
  address,
  signBytes,
  type Address,
  type Instruction,
  type KeyPairSigner,
  type SignatureBytes,
} from "@solana/kit";
import { findAssociatedTokenPda } from "@solana-program/token";

import { styleController } from "../../../style/styleController";
import type {
  ISolanaRelayPaymentOption,
  ISolanaRelayQuote,
  ISolanaRelaySendCallbacks,
  ISolanaRelaySendResult,
  ISolanaRelayService,
  ISolanaRelayWork,
} from "../../interfaces/business/ISolanaRelayService";
import type { IChainRepository } from "../../interfaces/data/IChainRepository";
import type {
  IOneshotRelayerRepository,
  ISolanaRelayerCapabilities,
  ISolanaRelayerEstimateResult,
} from "../../interfaces/data/IOneshotRelayerRepository";
import type { ISolanaRpc } from "../../interfaces/data/ISolanaRpc";
import type { IOWSProvider } from "../../interfaces/utils/IOWSProvider";
import type { ISolanaRelayTxBuilder } from "../../interfaces/utils/ISolanaRelayTxBuilder";
import type { ITransactionUtils } from "../../interfaces/utils/ITransactionUtils";
import { ESolanaRelayBlocker } from "../../types/enum/ESolanaRelayBlocker";
import {
  SolanaRelayBlockedError,
  SolanaRelayTaskError,
} from "../../types/error";
import type { SolanaTxUtils } from "../utils/SolanaTxUtils";

const POLL_MS = 1000;
const MAX_POLL_ATTEMPTS = 180;

/** Headroom over the simulated compute units, plus a fixed allowance. */
const COMPUTE_UNIT_MARGIN_PERCENT = 120n;
const COMPUTE_UNIT_ALLOWANCE = 1000n;

/** Placeholder payment for pricing; the fee does not depend on the amount. */
const QUOTE_PAYMENT_ATOMS = 1n;

/**
 * Refuse a fee above this many whole tokens. Payment tokens are USD
 * stablecoins and a real fee is around a cent, so a larger ask means the
 * relayer's answer is wrong.
 */
const MAX_FEE_WHOLE_TOKENS = 5n;

/**
 * Times the user may be asked to sign one send: the first, one more after an
 * expired blockhash, one more after a fee increase.
 */
const MAX_SIGN_ATTEMPTS = 3;

export class SolanaRelayService implements ISolanaRelayService {
  constructor(
    protected readonly chainRepository: IChainRepository,
    protected readonly relayerRepository: IOneshotRelayerRepository,
    protected readonly solanaRpc: ISolanaRpc,
    protected readonly owsProvider: IOWSProvider,
    protected readonly relayTxBuilder: ISolanaRelayTxBuilder,
    protected readonly solanaTxUtils: SolanaTxUtils,
    protected readonly transactionUtils: ITransactionUtils,
  ) {}

  async getPaymentOptions(
    chainId: SolanaChainId,
    owner: SolanaAccountAddress,
  ): Promise<ISolanaRelayPaymentOption[]> {
    const capabilities = await this.findCapabilities(chainId);
    if (capabilities === null) return [];

    return Promise.all(
      capabilities.tokens.map(async (token) => {
        const [ata] = await findAssociatedTokenPda({
          owner: address(owner),
          mint: address(token.mint),
          tokenProgram: address(token.tokenProgram),
        });
        const sourceTokenAccount = SolanaAddressUtils.asAtaAddress(ata);
        const exists = await this.solanaRpc.accountExists(
          chainId,
          sourceTokenAccount,
        );
        const balance = exists
          ? (
              await this.solanaRpc.getTokenAccountBalance(
                chainId,
                sourceTokenAccount,
              )
            ).amount
          : 0n;
        return {
          token,
          feePayer: capabilities.feePayer,
          sourceTokenAccount,
          balance,
        };
      }),
    );
  }

  workFromInstructions(
    chainId: SolanaChainId,
    owner: SolanaAccountAddress,
    instructions: readonly Instruction[],
    signers: readonly KeyPairSigner[] = [],
  ): ISolanaRelayWork {
    return {
      chainId,
      draft: this.relayTxBuilder.draftFromInstructions(owner, instructions),
      signers,
    };
  }

  async workFromHostMessage(
    chainId: SolanaChainId,
    owner: SolanaAccountAddress,
    messageBytes: Uint8Array,
  ): Promise<ISolanaRelayWork> {
    const { capabilities } = await this.requireRelay(chainId);
    return {
      chainId,
      draft: this.relayTxBuilder.draftFromHostMessage(
        owner,
        messageBytes,
        capabilities,
      ),
      signers: [],
    };
  }

  async quote(
    work: ISolanaRelayWork,
    option: ISolanaRelayPaymentOption,
  ): Promise<ISolanaRelayQuote> {
    const { relayerUrl, capabilities } = await this.requireRelay(work.chainId);
    const computeUnitLimit = await this.resolveComputeUnitLimit(
      work,
      option,
      capabilities,
    );
    const messageBytes = await this.compile(
      work,
      option,
      capabilities,
      computeUnitLimit,
      QUOTE_PAYMENT_ATOMS,
    );
    const estimate = await this.relayerRepository.estimateSolanaTransaction(
      relayerUrl,
      work.chainId,
      this.solanaTxUtils.buildWireTransaction(
        messageBytes,
        work.draft.owner,
        null,
      ),
    );
    this.assertEstimate(estimate, option);
    return {
      option,
      feeAtoms: estimate.requiredPaymentAmount,
      feeLamports: estimate.feeLamports,
      computeUnitLimit,
    };
  }

  async send(
    work: ISolanaRelayWork,
    quote: ISolanaRelayQuote,
    waitForConfirmation: boolean,
    callbacks?: ISolanaRelaySendCallbacks,
  ): Promise<ISolanaRelaySendResult> {
    const { chainId } = work;
    const { owner } = work.draft;
    const { relayerUrl, capabilities } = await this.requireRelay(chainId);
    const signer = await this.owsProvider.getSigner();

    let feeAtoms = quote.feeAtoms;
    let retriedExpiredBlockhash = false;
    for (let attempt = 1; attempt <= MAX_SIGN_ATTEMPTS; attempt += 1) {
      // The blockhash is fetched here, not when the quote was shown, so the
      // whole of its lifetime is left for the passkey ceremony.
      const messageBytes = await this.compile(
        work,
        quote.option,
        capabilities,
        quote.computeUnitLimit,
        feeAtoms,
      );
      const [signed] = await signer.solana.signTransaction([{ messageBytes }]);
      if (!signed) {
        throw new Error("The Signing Layer returned no signature");
      }
      const transaction = this.solanaTxUtils.buildWireTransaction(
        messageBytes,
        owner,
        signed.signatureBytes,
        await this.signWithKeypairs(work, messageBytes),
      );

      // Priced again after signing: the quote the relayer checks at send
      // lives 30 seconds, less than a slow passkey ceremony.
      const estimate = await this.relayerRepository.estimateSolanaTransaction(
        relayerUrl,
        chainId,
        transaction,
      );
      if (
        !estimate.success &&
        !retriedExpiredBlockhash &&
        /blockhash/i.test(estimate.error ?? "")
      ) {
        retriedExpiredBlockhash = true;
        continue;
      }
      this.assertEstimate(estimate, quote.option);
      if (estimate.requiredPaymentAmount > feeAtoms) {
        feeAtoms = estimate.requiredPaymentAmount;
        if (feeAtoms > quote.option.balance) {
          throw new Error(
            `The network fee rose above your ${quote.option.token.symbol} balance`,
          );
        }
        await callbacks?.onFinalFeeRequired?.(feeAtoms);
        continue;
      }

      callbacks?.onAwaitingConfirmation?.();
      const destinationUrl = styleController.get().destinationUrl;
      const relayerTransactionId =
        await this.relayerRepository.sendSolanaTransaction(relayerUrl, {
          chainId,
          transaction,
          context: estimate.context,
          memo: this.buildMemo(owner),
          ...(destinationUrl ? { destinationUrl } : {}),
        });
      return {
        relayerTransactionId,
        signature: await this.pollForSignature(
          relayerUrl,
          relayerTransactionId,
          waitForConfirmation,
        ),
      };
    }
    throw new Error(
      "The transaction could not be prepared in time. Please try again.",
    );
  }

  /** Relayer URL and capabilities for a chain the relayer sponsors, or throws. */
  protected async requireRelay(chainId: SolanaChainId): Promise<{
    relayerUrl: UriString;
    capabilities: ISolanaRelayerCapabilities;
  }> {
    const chain = await this.chainRepository.get(chainId);
    const capabilities = chain?.useRelayer
      ? await this.relayerRepository.getSolanaCapabilities(
          chain.relayerUrl,
          chainId,
        )
      : null;
    if (!chain || capabilities === null) {
      throw new Error(`The 1Shot relayer does not sponsor ${chainId}`);
    }
    return { relayerUrl: chain.relayerUrl, capabilities };
  }

  /** As {@link requireRelay}, but null when sponsoring is unavailable for any reason. */
  protected async findCapabilities(
    chainId: SolanaChainId,
  ): Promise<ISolanaRelayerCapabilities | null> {
    try {
      return (await this.requireRelay(chainId)).capabilities;
    } catch {
      return null;
    }
  }

  /**
   * The transaction's own limit when it fits the relayer's cap; otherwise
   * simulated usage plus a margin. The relayer requires a limit, and an
   * unset one would be priced at the default 200,000 units per instruction.
   */
  protected async resolveComputeUnitLimit(
    work: ISolanaRelayWork,
    option: ISolanaRelayPaymentOption,
    capabilities: ISolanaRelayerCapabilities,
  ): Promise<number> {
    const cap = capabilities.limits.maxComputeUnitLimit;
    const own = work.draft.computeUnitLimit;
    if (own !== null && own <= cap) return own;

    const messageBytes = await this.compile(
      work,
      option,
      capabilities,
      cap,
      QUOTE_PAYMENT_ATOMS,
    );
    const simulation = await this.solanaRpc.simulateTransaction(
      work.chainId,
      this.solanaTxUtils.buildWireTransaction(
        messageBytes,
        work.draft.owner,
        null,
      ),
    );
    if (simulation.err !== null) {
      throw new Error(
        `The transaction would fail: ${JSON.stringify(simulation.err)}`,
      );
    }
    if (simulation.unitsConsumed === undefined) return cap;
    const limit =
      (BigInt(simulation.unitsConsumed) * COMPUTE_UNIT_MARGIN_PERCENT) / 100n +
      COMPUTE_UNIT_ALLOWANCE;
    if (limit > BigInt(cap)) {
      throw new SolanaRelayBlockedError(ESolanaRelayBlocker.ComputeLimit);
    }
    return Number(limit);
  }

  /** Signatures of the keypairs the wallet holds for `work`, by address. */
  protected async signWithKeypairs(
    work: ISolanaRelayWork,
    messageBytes: Uint8Array,
  ): Promise<Map<Address, SignatureBytes>> {
    const signatures = new Map<Address, SignatureBytes>();
    const signed = await Promise.all(
      work.signers.map((signer) =>
        signBytes(signer.keyPair.privateKey, messageBytes),
      ),
    );
    work.signers.forEach((signer, index) => {
      signatures.set(signer.address, signed[index]!);
    });
    return signatures;
  }

  protected async compile(
    work: ISolanaRelayWork,
    option: ISolanaRelayPaymentOption,
    capabilities: ISolanaRelayerCapabilities,
    computeUnitLimit: number,
    paymentAmount: bigint,
  ): Promise<Uint8Array> {
    return this.relayTxBuilder.compile(work.draft, {
      capabilities,
      token: option.token,
      sourceTokenAccount: option.sourceTokenAccount,
      paymentAmount,
      computeUnitLimit,
      blockhash: await this.solanaRpc.getLatestBlockhash(work.chainId),
    });
  }

  protected assertEstimate(
    estimate: ISolanaRelayerEstimateResult,
    option: ISolanaRelayPaymentOption,
  ): void {
    if (!estimate.success) {
      throw new Error(
        estimate.error ?? "The relayer could not price this transaction",
      );
    }
    if (estimate.paymentToken !== option.token.mint) {
      throw new Error("The relayer priced a different payment token");
    }
    const maxFee = MAX_FEE_WHOLE_TOKENS * 10n ** BigInt(option.token.decimals);
    if (estimate.requiredPaymentAmount > maxFee) {
      throw new Error(
        `The relayer asked for an unexpectedly high fee (over ${MAX_FEE_WHOLE_TOKENS} ${option.token.symbol})`,
      );
    }
  }

  protected async pollForSignature(
    relayerUrl: UriString,
    relayerTransactionId: ISolanaRelaySendResult["relayerTransactionId"],
    waitForConfirmation: boolean,
  ): Promise<ISolanaRelaySendResult["signature"]> {
    for (let i = 0; i < MAX_POLL_ATTEMPTS; i += 1) {
      const status = await this.relayerRepository.getSolanaStatus(
        relayerUrl,
        relayerTransactionId,
      );
      if (status.status === 400 || status.status === 500) {
        throw new SolanaRelayTaskError(
          relayerTransactionId,
          status.status === 500,
          status.message ?? null,
        );
      }
      if (status.signature && (status.status === 200 || !waitForConfirmation)) {
        return status.signature;
      }
      await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    }
    throw new Error("Timed out waiting for the relayer transaction status");
  }

  protected buildMemo(owner: SolanaAccountAddress): string {
    const memo = JSON.stringify({
      wallet: owner,
      host: this.transactionUtils.resolveHostDomain(),
    });
    return memo.length <= 256 ? memo : memo.slice(0, 256);
  }
}
