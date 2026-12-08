import type { ESolanaRelayBlocker } from "../../types/enum/ESolanaRelayBlocker";

/**
 * Thrown when a transaction cannot be sponsored by the relayer. It can still
 * be sent the native way, with the user paying the fee in SOL.
 */
export class SolanaRelayBlockedError extends Error {
  constructor(public readonly blocker: ESolanaRelayBlocker) {
    super(`This transaction cannot be sponsored by the relayer (${blocker})`);
    this.name = "SolanaRelayBlockedError";
  }
}
