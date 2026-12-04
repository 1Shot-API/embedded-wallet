import type { ISolanaSendRequirements } from "../../interfaces/utils/ISolanaSendRequirements";
import { ESolanaSendAmountIssue } from "../../types/enum/ESolanaSendAmountIssue";
import {
  makeSolanaLamports,
  type SolanaLamports,
} from "../../types/primitives/SolanaLamports";

/** See {@link ISolanaSendRequirements} for the rent rules this enforces. */
export class SolanaSendRequirements implements ISolanaSendRequirements {
  constructor(
    public readonly feeLamports: SolanaLamports,
    public readonly rentExemptMinimumLamports: SolanaLamports,
    public readonly recipientBalanceLamports: SolanaLamports | null,
  ) {}

  check(
    balanceLamports: SolanaLamports,
    amountLamports: SolanaLamports,
  ): ESolanaSendAmountIssue | null {
    if (amountLamports + this.feeLamports > balanceLamports) {
      return ESolanaSendAmountIssue.InsufficientBalance;
    }
    if (
      this.recipientBalanceLamports !== null &&
      this.recipientBalanceLamports + amountLamports <
        this.rentExemptMinimumLamports
    ) {
      return ESolanaSendAmountIssue.RecipientBelowRentMinimum;
    }
    const remaining = balanceLamports - amountLamports - this.feeLamports;
    if (remaining > 0n && remaining < this.rentExemptMinimumLamports) {
      return ESolanaSendAmountIssue.SenderBelowRentMinimum;
    }
    return null;
  }

  maxSendLamports(balanceLamports: SolanaLamports): SolanaLamports {
    return makeSolanaLamports(
      balanceLamports > this.feeLamports
        ? balanceLamports - this.feeLamports
        : 0n,
    );
  }

  sponsored(): ISolanaSendRequirements {
    return new SolanaSendRequirements(
      makeSolanaLamports(0n),
      this.rentExemptMinimumLamports,
      this.recipientBalanceLamports,
    );
  }
}
