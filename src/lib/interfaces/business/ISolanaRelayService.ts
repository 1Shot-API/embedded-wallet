import type {
  RelayerTransactionId,
  SolanaAccountAddress,
  SolanaATAAddress,
  SolanaChainId,
  SolanaTransactionHash,
} from "@1shotapi/ows-types";
import type { Instruction, KeyPairSigner } from "@solana/kit";

import type { SolanaLamports } from "../../types/primitives/SolanaLamports";
import type { ISolanaRelayerPaymentToken } from "../data/IOneshotRelayerRepository";
import type { ISolanaRelayDraft } from "../utils/ISolanaRelayTxBuilder";

/** A transaction to be sponsored by the relayer. */
export interface ISolanaRelayWork {
  chainId: SolanaChainId;
  draft: ISolanaRelayDraft;
  /**
   * Keypairs the wallet holds that must sign besides the user (e.g. a new
   * account the transaction creates). They count toward the relayer's
   * signature limit.
   */
  signers: readonly KeyPairSigner[];
}

/** A token the user could pay the relayer with, and how much of it they hold. */
export interface ISolanaRelayPaymentOption {
  token: ISolanaRelayerPaymentToken;
  /** The relayer account that pays the SOL network fee. */
  feePayer: SolanaAccountAddress;
  /** The user's token account for this token (it may not exist yet). */
  sourceTokenAccount: SolanaATAAddress;
  /** Token atoms; 0 when the user has no token account. */
  balance: bigint;
}

export interface ISolanaRelayQuote {
  option: ISolanaRelayPaymentOption;
  /** Payment the relayer asks for, in token atoms. */
  feeAtoms: bigint;
  /** The SOL network fee the relayer pays. */
  feeLamports: SolanaLamports;
  /** Compute unit limit settled for this transaction; reused when sending. */
  computeUnitLimit: number;
}

export interface ISolanaRelaySendCallbacks {
  /**
   * The relayer's price rose above the quote after signing. Resolve when the
   * user accepts the new amount (they will sign again); reject to abort.
   */
  onFinalFeeRequired?: (feeAtoms: bigint) => Promise<void>;
  /** Signed and handed to the relayer; waiting for the chain. */
  onAwaitingConfirmation?: () => void;
}

export interface ISolanaRelaySendResult {
  relayerTransactionId: RelayerTransactionId;
  /** Transaction id: the relayer fee payer's signature, not the user's. */
  signature: SolanaTransactionHash;
}

/**
 * Sends Solana transactions through the 1Shot relayer: the relayer pays the
 * SOL network fee and the user pays the relayer in a token.
 */
export interface ISolanaRelayService {
  /**
   * Tokens the relayer accepts on `chainId`, with the owner's balances. Empty
   * when the relayer does not sponsor this chain or cannot be reached; the
   * native SOL path is then the only option.
   */
  getPaymentOptions(
    chainId: SolanaChainId,
    owner: SolanaAccountAddress,
  ): Promise<ISolanaRelayPaymentOption[]>;

  /** Work for instructions the wallet built itself. */
  workFromInstructions(
    chainId: SolanaChainId,
    owner: SolanaAccountAddress,
    instructions: readonly Instruction[],
    signers?: readonly KeyPairSigner[],
  ): ISolanaRelayWork;

  /**
   * Work for a host's compiled message. Throws `SolanaRelayBlockedError` when
   * the message cannot be restructured for the relayer.
   */
  workFromHostMessage(
    chainId: SolanaChainId,
    owner: SolanaAccountAddress,
    messageBytes: Uint8Array,
  ): Promise<ISolanaRelayWork>;

  /**
   * Price `work` paid with `option`. Nothing is signed. Throws when the
   * transaction would fail, with the relayer's reason, and
   * `SolanaRelayBlockedError` when it does not fit what the relayer sponsors.
   */
  quote(
    work: ISolanaRelayWork,
    option: ISolanaRelayPaymentOption,
  ): Promise<ISolanaRelayQuote>;

  /**
   * Sign and send `work`, paying `quote.feeAtoms`. With
   * `waitForConfirmation` false, resolves as soon as the transaction id is
   * known. Throws `SolanaRelayTaskError` when the relayer accepted the
   * transaction and it did not succeed.
   */
  send(
    work: ISolanaRelayWork,
    quote: ISolanaRelayQuote,
    waitForConfirmation: boolean,
    callbacks?: ISolanaRelaySendCallbacks,
  ): Promise<ISolanaRelaySendResult>;
}

export const ISolanaRelayServiceType = Symbol.for("ISolanaRelayService");
