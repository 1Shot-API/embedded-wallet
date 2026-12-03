import type {
  Base64String,
  EVMAccountAddress,
  EVMChainId,
  EVMContractAddress,
  EVMTransactionHash,
  HexString,
  RelayerTransactionId,
  SolanaAccountAddress,
  SolanaATAAddress,
  SolanaChainId,
  SolanaMintAddress,
  SolanaProgramAddress,
  SolanaTransactionHash,
  UriString,
} from "@1shotapi/ows-types";

import type { SolanaLamports } from "../../types/primitives/SolanaLamports";

export interface ISendTransactionResult {
  relayerTransactionId: RelayerTransactionId;
  transactionHash: EVMTransactionHash;
}

/** Relayer accepted the task. The hash is not known until inclusion. */
export interface IAcceptedRelayerSend {
  relayerTransactionId: RelayerTransactionId;
}

export interface IRelayerPaymentToken {
  address: EVMContractAddress;
  symbol: string;
  name?: string;
  decimals: number;
}

export interface IRelayerCapabilities {
  feeCollector: EVMAccountAddress;
  targetAddress: EVMAccountAddress;
  tokens: IRelayerPaymentToken[];
}

export interface IRelayerFeeData {
  chainId: string;
  token: IRelayerPaymentToken;
  rate: number;
  minFee: string;
  expiry: number;
  gasPrice: HexString;
  feeCollector: EVMAccountAddress;
  targetAddress?: EVMAccountAddress;
  context?: string;
}

export interface IRelayer7710Execution {
  /** Call target — EOA or contract (e.g. ERC-20 fee token). */
  target: EVMAccountAddress | EVMContractAddress;
  value: string;
  data: HexString;
}

export interface IRelayer7710TransactionEntry {
  permissionContext: unknown[];
  executions: IRelayer7710Execution[];
}

export interface IRelayerAuthorizationEntry {
  address: `0x${string}`;
  chainId: number;
  nonce: number;
  r: `0x${string}`;
  s: `0x${string}`;
  yParity: number;
}

export interface IRelayer7710Params {
  chainId: string;
  transactions: IRelayer7710TransactionEntry[];
  authorizationList?: IRelayerAuthorizationEntry[];
  context?: string;
  memo?: string;
  delegationSecret?: string;
  /** URL for transaction status update webhooks from the 1Shot Relayer (≤256 chars). */
  destinationUrl?: string;
}

export interface IRelayerEstimateResult {
  success: boolean;
  paymentTokenAddress?: EVMContractAddress;
  paymentChain?: number;
  gasUsed: Record<string, string>;
  requiredPaymentAmount?: string;
  context?: string;
  /** Per-chain signed quotes for multichain send (`params[i].context`). */
  contextByChainId?: Record<string, string>;
  error?: string;
}

export type ERelayerTaskStatus = 100 | 110 | 200 | 400 | 500;

export interface IRelayerStatusResult {
  id: string;
  status: ERelayerTaskStatus;
  chainId?: string;
  hash?: EVMTransactionHash;
  message?: string;
  memo?: string;
}

/** A token the relayer accepts as payment for sponsoring a Solana transaction. */
export interface ISolanaRelayerPaymentToken {
  mint: SolanaMintAddress;
  symbol: string;
  decimals: number;
  tokenProgram: SolanaProgramAddress;
  /** Destination of the payment transfer for this token. */
  feeReceiverTokenAccount: SolanaATAAddress;
}

/** Caps a sponsored Solana transaction must stay within. */
export interface ISolanaRelayerLimits {
  maxComputeUnitLimit: number;
  /** Micro-lamports per compute unit (legacy and v0 messages). */
  maxComputeUnitPrice: bigint;
  /** Fee payer included. */
  maxSignatures: number;
}

export interface ISolanaRelayerCapabilities {
  /** Must be the fee payer of every sponsored transaction. */
  feePayer: SolanaAccountAddress;
  tokens: ISolanaRelayerPaymentToken[];
  limits: ISolanaRelayerLimits;
}

export interface ISolanaRelayerEstimateResult {
  /** False when the relayer's simulation failed; see `error`. */
  success: boolean;
  feeLamports: SolanaLamports;
  paymentToken: SolanaMintAddress;
  /** Payment the transaction must carry, in token atoms. */
  requiredPaymentAmount: bigint;
  /** Signed quote to pass to send. Valid for about 30 seconds. */
  context: string;
  error: string | null;
}

export interface ISolanaRelayerSendParams {
  chainId: SolanaChainId;
  /** Base64 wire transaction signed by everyone except the fee payer. */
  transaction: Base64String;
  context?: string;
  memo?: string;
  destinationUrl?: string;
}

export interface ISolanaRelayerStatusResult {
  status: ERelayerTaskStatus;
  /** Transaction id (the fee payer's signature). Present from Submitted on. */
  signature?: SolanaTransactionHash;
  message?: string;
}

/**
 * Data client for the public 1Shot relayer JSON-RPC.
 * Orchestration lives in business {@link import("../business/utils/ITransactionUtils").ITransactionUtils}
 * / {@link import("../business/ITransactionService").ITransactionService}.
 * Raw eth_sendRawTransaction lives on {@link import("./IEVMRepository").IEVMRepository}.
 */
export interface IOneshotRelayerRepository {
  getCapabilities(
    relayerUrl: UriString,
    chainId: EVMChainId,
  ): Promise<IRelayerCapabilities>;

  getFeeData(
    relayerUrl: UriString,
    chainId: EVMChainId,
    token: EVMContractAddress,
  ): Promise<IRelayerFeeData>;

  estimate7710Transaction(
    relayerUrl: UriString,
    params: IRelayer7710Params,
  ): Promise<IRelayerEstimateResult>;

  estimate7710TransactionMultichain(
    relayerUrl: UriString,
    params: IRelayer7710Params[],
  ): Promise<IRelayerEstimateResult>;

  send7710Transaction(
    relayerUrl: UriString,
    params: IRelayer7710Params,
  ): Promise<RelayerTransactionId>;

  send7710TransactionMultichain(
    relayerUrl: UriString,
    params: IRelayer7710Params[],
  ): Promise<RelayerTransactionId[]>;

  getStatus(
    relayerUrl: UriString,
    taskId: RelayerTransactionId,
  ): Promise<IRelayerStatusResult>;

  /**
   * Solana sponsoring capabilities, or null when this relayer does not
   * sponsor `chainId`. A null answer is not cached.
   */
  getSolanaCapabilities(
    relayerUrl: UriString,
    chainId: SolanaChainId,
  ): Promise<ISolanaRelayerCapabilities | null>;

  /**
   * Price a Solana wire transaction (signatures may be missing; the payment
   * amount may be a placeholder). `token` is only needed when the transaction
   * carries no payment transfer yet.
   */
  estimateSolanaTransaction(
    relayerUrl: UriString,
    chainId: SolanaChainId,
    transaction: Base64String,
    token?: SolanaMintAddress,
  ): Promise<ISolanaRelayerEstimateResult>;

  sendSolanaTransaction(
    relayerUrl: UriString,
    params: ISolanaRelayerSendParams,
  ): Promise<RelayerTransactionId>;

  getSolanaStatus(
    relayerUrl: UriString,
    taskId: RelayerTransactionId,
  ): Promise<ISolanaRelayerStatusResult>;
}

export const IOneshotRelayerRepositoryType = Symbol.for(
  "IOneshotRelayerRepository",
);
