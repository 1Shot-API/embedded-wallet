import type { RelayerTransactionId } from "@1shotapi/ows-types";

/**
 * A relayed Solana transaction that the relayer accepted but that did not
 * succeed. `landed` is false when it never reached the chain (nothing was
 * charged), true when it executed and failed (the user's payment was rolled
 * back with it).
 */
export class SolanaRelayTaskError extends Error {
  constructor(
    public readonly relayerTransactionId: RelayerTransactionId,
    public readonly landed: boolean,
    public readonly relayerMessage: string | null,
  ) {
    super(
      (landed
        ? "The transaction failed on chain"
        : "The transaction was not sent and nothing was charged") +
        (relayerMessage ? `: ${relayerMessage}` : ""),
    );
    this.name = "SolanaRelayTaskError";
  }
}
