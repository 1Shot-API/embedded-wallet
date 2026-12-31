import type {
  SolanaAccountAddress,
  SolanaATAAddress,
} from "@1shotapi/ows-types";
import type { Instruction } from "@solana/kit";

import type {
  ISolanaRelayerCapabilities,
  ISolanaRelayerPaymentToken,
} from "../data/IOneshotRelayerRepository";
import type { ISolanaBlockhash } from "../data/ISolanaRpc";

/**
 * A transaction's own instructions, ready to be completed into a message the
 * relayer sponsors. Built once per transaction; compiled once per blockhash
 * and payment amount.
 */
export interface ISolanaRelayDraft {
  readonly version: "legacy" | 0;
  /** The user: payment authority, and the only signer the wallet controls. */
  readonly owner: SolanaAccountAddress;
  readonly instructions: readonly Instruction[];
  /** Index of the transaction's own SetComputeUnitLimit, or null. */
  readonly limitIndex: number | null;
  /** Index of the transaction's own SetComputeUnitPrice, or null. */
  readonly priceIndex: number | null;
  /** Compute unit limit the transaction asked for, or null. */
  readonly computeUnitLimit: number | null;
  /** Micro-lamports per compute unit the transaction asked for, or null. */
  readonly computeUnitPrice: bigint | null;
}

export interface ISolanaRelayCompileParams {
  capabilities: ISolanaRelayerCapabilities;
  token: ISolanaRelayerPaymentToken;
  /** The owner's token account the payment is taken from. */
  sourceTokenAccount: SolanaATAAddress;
  /** Payment in token atoms. */
  paymentAmount: bigint;
  computeUnitLimit: number;
  blockhash: ISolanaBlockhash;
}

/**
 * Restructures Solana transactions so the relayer pays the network fee: the
 * relayer becomes fee payer, a compute unit limit is set, and a token payment
 * to the relayer is appended.
 *
 * The transaction's own instructions keep their order and index; everything
 * added goes at the end, so programs that address instructions by index are
 * not disturbed. Methods throw `SolanaRelayBlockedError` when a transaction
 * cannot be restructured.
 */
export interface ISolanaRelayTxBuilder {
  /** Draft for instructions the wallet built itself. */
  draftFromInstructions(
    owner: SolanaAccountAddress,
    instructions: readonly Instruction[],
  ): ISolanaRelayDraft;

  /**
   * Draft from a host's compiled message, whose fee payer and only signer is
   * `owner`.
   */
  draftFromHostMessage(
    owner: SolanaAccountAddress,
    messageBytes: Uint8Array,
    capabilities: ISolanaRelayerCapabilities,
  ): ISolanaRelayDraft;

  /** Compiled message bytes for the user to sign. */
  compile(
    draft: ISolanaRelayDraft,
    params: ISolanaRelayCompileParams,
  ): Uint8Array;
}
