/** Why a native SOL send amount would be rejected before or during preflight. */
export enum ESolanaSendAmountIssue {
  /** Amount plus network fee exceeds the sender's balance. */
  InsufficientBalance = "InsufficientBalance",
  /** Recipient would end below the rent-exempt minimum (e.g. a new account). */
  RecipientBelowRentMinimum = "RecipientBelowRentMinimum",
  /** Sender would keep some SOL, but less than the rent-exempt minimum. */
  SenderBelowRentMinimum = "SenderBelowRentMinimum",
}
