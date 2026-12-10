import type {
  Base64String,
  SolanaAccountAddress,
  SolanaATAAddress,
  SolanaChainId,
  SolanaMintAddress,
  SolanaProgramAddress,
  SolanaTransactionHash,
} from "@1shotapi/ows-types";

import type { SolanaLamports } from "../../types/primitives/SolanaLamports";

export interface ISolanaBlockhash {
  blockhash: string;
  lastValidBlockHeight: bigint;
}

export interface ISolanaSimulateResult {
  /** Non-null when the RPC reports a simulation error. */
  err: unknown | null;
  logs?: string[];
  /** Compute units the simulated transaction used, when the RPC reports it. */
  unitsConsumed?: number;
}

export interface ISolanaTokenAccountBalance {
  amount: bigint;
  decimals: number;
}

/** jsonParsed mint account fields used when adding an arbitrary SPL. */
export interface ISolanaMintInfo {
  decimals: number;
  /** Token or Token-2022 program that owns the mint account. */
  tokenProgram: SolanaProgramAddress;
}

export interface ISolanaSignatureStatus {
  /** Non-null when the transaction landed and failed. */
  err: unknown | null;
  confirmationStatus: "processed" | "confirmed" | "finalized" | null;
}

export interface ISolanaSignatureInfo {
  signature: SolanaTransactionHash;
  /** Unix seconds when available; null when the RPC omits blockTime. */
  blockTime: number | null;
  err: unknown | null;
}

/** Minimal jsonParsed transaction fields used for SPL activity. */
export interface ISolanaParsedTransaction {
  signature: SolanaTransactionHash;
  blockTime: number | null;
  err: unknown | null;
  /** Token-account balance rows from meta.preTokenBalances / postTokenBalances. */
  preTokenBalances: ISolanaParsedTokenBalance[];
  postTokenBalances: ISolanaParsedTokenBalance[];
}

export interface ISolanaParsedTokenBalance {
  accountIndex: number;
  mint: string;
  owner: string | null;
  amount: bigint;
  decimals: number;
  /** Account pubkey at this meta index when present in accountKeys. */
  accountAddress: string | null;
}

export interface ISolanaRpc {
  getBalance(
    chainId: SolanaChainId,
    address: SolanaAccountAddress,
  ): Promise<SolanaLamports>;

  getLatestBlockhash(chainId: SolanaChainId): Promise<ISolanaBlockhash>;

  /**
   * Smallest non-zero balance an account holding `dataLength` bytes may keep
   * (0 for a plain wallet account).
   */
  getMinimumBalanceForRentExemption(
    chainId: SolanaChainId,
    dataLength: number,
  ): Promise<SolanaLamports>;

  /**
   * Prefight simulation. Prefer `sigVerify: false` so unsigned wires work
   * before the passkey ceremony.
   */
  simulateTransaction(
    chainId: SolanaChainId,
    transaction: Base64String,
  ): Promise<ISolanaSimulateResult>;

  /**
   * Network fee for a compiled message (Base64), or null when its blockhash
   * has expired.
   */
  getFeeForMessage(
    chainId: SolanaChainId,
    message: Base64String,
  ): Promise<SolanaLamports | null>;

  sendRawTransaction(
    chainId: SolanaChainId,
    transaction: Base64String,
  ): Promise<SolanaTransactionHash>;

  /**
   * Status of a recently submitted signature, or null when the node has not
   * seen it yet. `confirmationStatus` is null until the cluster has a vote.
   */
  getSignatureStatuses(
    chainId: SolanaChainId,
    signature: SolanaTransactionHash,
  ): Promise<ISolanaSignatureStatus | null>;

  /** Current block height at confirmed commitment. */
  getBlockHeight(chainId: SolanaChainId): Promise<bigint>;

  /** True when the account exists on-chain (data length &gt; 0). */
  accountExists(
    chainId: SolanaChainId,
    address: SolanaAccountAddress | SolanaATAAddress | SolanaMintAddress,
  ): Promise<boolean>;

  /**
   * Owner program of a mint account (classic Token vs Token-2022).
   * Throws if the account is missing or not a mint.
   */
  getMintTokenProgram(
    chainId: SolanaChainId,
    mint: SolanaMintAddress,
  ): Promise<SolanaProgramAddress>;

  /**
   * jsonParsed mint probe: decimals + owning token program.
   * Throws if missing or not a Token / Token-2022 mint.
   */
  getMintInfo(
    chainId: SolanaChainId,
    mint: SolanaMintAddress,
  ): Promise<ISolanaMintInfo>;

  getTokenAccountBalance(
    chainId: SolanaChainId,
    tokenAccount: SolanaATAAddress,
  ): Promise<ISolanaTokenAccountBalance>;

  /** Recent signatures for an account (wallet or ATA), newest first. */
  getSignaturesForAddress(
    chainId: SolanaChainId,
    address: SolanaAccountAddress | SolanaATAAddress,
    limit: number,
  ): Promise<ISolanaSignatureInfo[]>;

  /** jsonParsed transaction for SPL balance-delta activity. */
  getParsedTransaction(
    chainId: SolanaChainId,
    signature: SolanaTransactionHash,
  ): Promise<ISolanaParsedTransaction | null>;
}

export const ISolanaRpcType = Symbol.for("ISolanaRpc");
