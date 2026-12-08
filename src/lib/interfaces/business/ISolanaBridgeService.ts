import type {
  EVMAccountAddress,
  EVMChainId,
  SolanaAccountAddress,
  SolanaATAAddress,
  SolanaChainId,
  SolanaMintAddress,
  SolanaTransactionHash,
  TransactionHash,
} from "@1shotapi/ows-types";
import type { Instruction, KeyPairSigner } from "@solana/kit";

import type { KnownAsset } from "../../types/domain/KnownAsset";
import type { SupportedChain } from "../../types/domain/SupportedChain";
import type { ECctpTransferSpeed } from "../../types/enum/ECctpTransferSpeed";
import type { ICctpInFlightBurn } from "../data/ICircleRepository";

import type { ICctpBridgeResult, ICctpPollProgress } from "./IBridgeService";

export interface ISolanaCctpQuoteParams {
  sourceChainId: SolanaChainId;
  destChainId: EVMChainId;
  amountAtoms: bigint;
  speed: ECctpTransferSpeed;
  owner: SolanaAccountAddress;
  /** EVM mint recipient (defaults to session EVM address in UI). */
  mintRecipient: EVMAccountAddress;
  /** Source USDC mint (catalog). */
  mint: SolanaMintAddress;
  /** Owner USDC ATA (must exist / be tracked). */
  burnAta: SolanaATAAddress;
}

export interface ISolanaCctpBridgeQuote {
  sourceChainId: SolanaChainId;
  destChainId: EVMChainId;
  amountAtoms: bigint;
  speed: ECctpTransferSpeed;
  owner: SolanaAccountAddress;
  mintRecipient: EVMAccountAddress;
  mint: SolanaMintAddress;
  burnAta: SolanaATAAddress;
  sourceUsdc: KnownAsset;
  destChain: SupportedChain;
  minFinalityThreshold: number;
  forwardFee: bigint;
  protocolFee: bigint;
  maxFee: bigint;
  totalBurn: bigint;
  netReceivedAtoms: bigint;
}

/** The burn of a quote, for a transaction the relayer sponsors. */
export interface ISolanaCctpBurnPlan {
  instructions: readonly Instruction[];
  /** The one-time account Circle's message is written to; it must sign. */
  signers: readonly KeyPairSigner[];
}

/**
 * Solana → EVM CCTP V2 USDC bridge: the user burns USDC on Solana (paying the
 * network fee in SOL, or the 1Shot Relayer in a token), and Circle Forwarding
 * mints on the EVM destination.
 */
export interface ISolanaBridgeService {
  listDestinations(sourceChainId: SolanaChainId): Promise<SupportedChain[]>;

  quote(params: ISolanaCctpQuoteParams): Promise<ISolanaCctpBridgeQuote>;

  /**
   * Sign and send the burn with the user paying the SOL network fee. Resolves
   * once it is submitted; follow with `awaitForwarding`.
   */
  burn(quote: ISolanaCctpBridgeQuote): Promise<SolanaTransactionHash>;

  /**
   * The burn at the quote's fees, for a transaction the relayer sponsors.
   * Nothing is signed. The owner still pays the rent of Circle's message
   * account in SOL.
   */
  buildBurn(quote: ISolanaCctpBridgeQuote): Promise<ISolanaCctpBurnPlan>;

  /**
   * Record a submitted burn (so it can be resumed) and wait for Circle to
   * mint on the destination.
   */
  awaitForwarding(
    quote: ISolanaCctpBridgeQuote,
    burnTxHash: SolanaTransactionHash,
    onProgress?: (progress: ICctpPollProgress) => void,
  ): Promise<ICctpBridgeResult>;

  resume(owner: SolanaAccountAddress): Promise<ICctpInFlightBurn | null>;

  pollUntilForwarded(
    inFlight: ICctpInFlightBurn,
    onProgress?: (progress: ICctpPollProgress) => void,
  ): Promise<TransactionHash>;
}

export const ISolanaBridgeServiceType = Symbol.for("ISolanaBridgeService");
