import type { ESolanaSendAmountIssue } from "../../types/enum/ESolanaSendAmountIssue";
import type { SolanaLamports } from "../../types/primitives/SolanaLamports";

/**
 * Chain facts needed to validate a transaction that spends the wallet's SOL.
 *
 * Solana rejects a transaction that leaves any account with a balance above
 * zero but below the rent-exempt minimum (`InsufficientFundsForRent`). For the
 * sender that means: keep at least the minimum, or end at exactly zero. For a
 * native SOL recipient it means: end at or above the minimum (so a new
 * account needs at least the minimum).
 */
export interface ISolanaSendRequirements {
  readonly feeLamports: SolanaLamports;
  /** Rent-exempt minimum for a plain system account (0 data bytes). */
  readonly rentExemptMinimumLamports: SolanaLamports;
  /**
   * SOL balance of the account receiving SOL. Null when no SOL goes to another
   * wallet account (SPL transfers, token-account creation).
   */
  readonly recipientBalanceLamports: SolanaLamports | null;

  /**
   * First rule broken when a wallet holding `balanceLamports` spends
   * `amountLamports` plus the fee, or null. `amountLamports` is the SOL leaving
   * the wallet besides the fee: the transfer amount for a native send, or the
   * rent deposit for a token account the wallet creates.
   */
  check(
    balanceLamports: SolanaLamports,
    amountLamports: SolanaLamports,
  ): ESolanaSendAmountIssue | null;

  /** Largest sendable amount: the whole balance minus the fee (empties the sender). */
  maxSendLamports(balanceLamports: SolanaLamports): SolanaLamports;

  /**
   * The same rules with no SOL fee, for a transaction whose network fee the
   * relayer pays.
   */
  sponsored(): ISolanaSendRequirements;
}
