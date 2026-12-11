import type {
  SolanaAccountAddress,
  SolanaATAAddress,
  SolanaChainId,
  SolanaMintAddress,
  SolanaTransactionHash,
} from "@1shotapi/ows-types";
import type { Instruction } from "@solana/kit";

import type { SolanaLamports } from "../../types/primitives/SolanaLamports";
import type { ISolanaSendRequirements } from "../utils/ISolanaSendRequirements";

export interface ISolanaSendParams {
  chainId: SolanaChainId;
  from: SolanaAccountAddress;
  to: SolanaAccountAddress;
  /** Amount in lamports (not including network fee). */
  amountLamports: SolanaLamports;
}

export interface ISolanaSendResult {
  signature: SolanaTransactionHash;
  /** Estimated prioritization / base fee reserve used when building (lamports). */
  feeLamports: SolanaLamports;
}

export interface ISolanaEnsureAtaParams {
  chainId: SolanaChainId;
  owner: SolanaAccountAddress;
  mint: SolanaMintAddress;
}

export interface ISolanaEnsureAtaResult {
  ataAddress: SolanaATAAddress;
  /** True when CreateIdempotent was submitted (account was missing). */
  created: boolean;
  signature: SolanaTransactionHash | null;
  /** Rent + fee reserve when creating; 0 when ATA already existed. */
  rentLamports: SolanaLamports;
}

/** Instructions that create the owner's token account, for a transaction the relayer sponsors. */
export interface ISolanaAtaPlan {
  ataAddress: SolanaATAAddress;
  /** True when the account is already there: nothing to send. */
  exists: boolean;
  /** Empty when the account exists. */
  instructions: readonly Instruction[];
  /** Rent the owner pays in SOL; 0 when the account exists. */
  rentLamports: SolanaLamports;
}

export interface ISolanaSendSplParams {
  chainId: SolanaChainId;
  from: SolanaAccountAddress;
  to: SolanaAccountAddress;
  mint: SolanaMintAddress;
  /** Raw token amount in smallest units. */
  amount: bigint;
  decimals: number;
}

/** Notified once a native send has been broadcast and is waiting to confirm. */
export interface ISolanaNativeSendHook {
  onBroadcast?: () => void;
}

export interface ISolanaSendSplResult {
  signature: SolanaTransactionHash;
  feeLamports: SolanaLamports;
  /** True when destination ATA CreateIdempotent was included. */
  createdRecipientAta: boolean;
  rentLamports: SolanaLamports;
}

/** Instructions for an SPL send, for a transaction the relayer sponsors. */
export interface ISolanaSplSendPlan {
  instructions: readonly Instruction[];
  /** True when the recipient's token account is created (the sender pays its rent). */
  createdRecipientAta: boolean;
  rentLamports: SolanaLamports;
}

export interface ISolanaCloseAtaResult {
  signature: SolanaTransactionHash;
  feeLamports: SolanaLamports;
  /** Rent returned to the owner (estimate; actual amount is on-chain). */
  rentReclaimedLamports: SolanaLamports;
}

export interface ISolanaService {
  getBalance(
    chainId: SolanaChainId,
    address: SolanaAccountAddress,
  ): Promise<SolanaLamports>;

  /**
   * Fee, rent-exempt minimum and recipient balance for validating a native
   * SOL send from `from` to `to` (see {@link ISolanaSendRequirements.check}).
   */
  getSendRequirements(
    chainId: SolanaChainId,
    from: SolanaAccountAddress,
    to: SolanaAccountAddress,
  ): Promise<ISolanaSendRequirements>;

  /** Network fee of a plain transfer, for display before a recipient is known. */
  estimateTransferFeeLamports(): SolanaLamports;

  /**
   * Instructions of a native SOL send, for a transaction the relayer
   * sponsors. Nothing is checked or signed.
   */
  buildSendInstructions(params: ISolanaSendParams): readonly Instruction[];

  /**
   * Instructions of an SPL send, for a transaction the relayer sponsors.
   * Throws when the sender has no token account or too few tokens. Nothing
   * is signed.
   */
  buildSendSplInstructions(
    params: ISolanaSendSplParams,
  ): Promise<ISolanaSplSendPlan>;

  /**
   * For a transaction the relayer sponsors: throws `SolanaSendAmountError`
   * when `owner` paying `amountLamports` of rent would break a SOL balance or
   * rent rule. The relayer pays the network fee but cannot fund accounts.
   */
  assertSponsoredSpend(
    chainId: SolanaChainId,
    owner: SolanaAccountAddress,
    amountLamports: SolanaLamports,
  ): Promise<void>;

  /**
   * Throws `SolanaSendAmountError` before signing when the amount breaks a
   * balance or rent rule.
   */
  send(
    params: ISolanaSendParams,
    hook?: ISolanaNativeSendHook,
  ): Promise<ISolanaSendResult>;

  /**
   * Poll until `signature` is confirmed. Throws when the transaction fails,
   * its blockhash expires, or the poll times out. Omit
   * `lastValidBlockHeight` when the expiry height is unknown.
   */
  confirmSignature(
    chainId: SolanaChainId,
    signature: SolanaTransactionHash,
    lastValidBlockHeight?: bigint,
  ): Promise<void>;

  /**
   * Derive the owner’s ATA for `mint`; CreateIdempotent if missing.
   * User pays rent + fees when creating. Throws `SolanaSendAmountError` when
   * paying them would break a balance or rent rule.
   */
  ensureAta(params: ISolanaEnsureAtaParams): Promise<ISolanaEnsureAtaResult>;

  /**
   * As `ensureAta`, for a transaction the relayer sponsors. The owner still
   * pays the rent in SOL (see `assertSponsoredSpend`). Nothing is signed.
   */
  buildEnsureAtaInstructions(
    params: ISolanaEnsureAtaParams,
  ): Promise<ISolanaAtaPlan>;

  /** Whether the recipient already has an ATA for `mint` (for confirm-sheet rent copy). */
  recipientAtaExists(
    chainId: SolanaChainId,
    owner: SolanaAccountAddress,
    mint: SolanaMintAddress,
  ): Promise<{ exists: boolean; ataAddress: SolanaATAAddress }>;

  /**
   * Throws `SolanaSendAmountError` when the fee (plus recipient token-account
   * rent, if created) breaks a SOL balance or rent rule.
   */
  sendSpl(
    params: ISolanaSendSplParams,
    hook?: ISolanaNativeSendHook,
  ): Promise<ISolanaSendSplResult>;

  /**
   * Close the owner’s ATA for `mint` and reclaim rent to `owner`.
   * Requires a zero token balance; throws otherwise.
   */
  closeAta(params: ISolanaEnsureAtaParams): Promise<ISolanaCloseAtaResult>;

  /**
   * As `closeAta`, for a transaction the relayer sponsors. Throws when the
   * account is missing or not empty. Nothing is signed.
   */
  buildCloseAtaInstructions(
    params: ISolanaEnsureAtaParams,
  ): Promise<readonly Instruction[]>;

  /** Typical ATA rent-exempt minimum (lamports) for UI estimates. */
  estimateAtaRentLamports(): SolanaLamports;
}

export const ISolanaServiceType = Symbol.for("ISolanaService");
