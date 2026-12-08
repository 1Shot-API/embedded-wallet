import type { ISolanaSendRequirements } from "../../interfaces/utils/ISolanaSendRequirements";
import type { ESolanaSendAmountIssue } from "../../types/enum/ESolanaSendAmountIssue";

/**
 * Thrown by `SolanaService` before signing when a transaction would break a
 * balance or rent rule. UI maps `issue` to configurable copy; `message` is an
 * English fallback.
 */
export class SolanaSendAmountError extends Error {
  constructor(
    public readonly issue: ESolanaSendAmountIssue,
    public readonly requirements: ISolanaSendRequirements,
    message: string,
  ) {
    super(message);
    this.name = "SolanaSendAmountError";
  }
}
