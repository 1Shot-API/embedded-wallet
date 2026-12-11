/** Domain event kinds for the wallet event bus. */
export enum EWalletEventKind {
  RefreshBalanceRequested = "refreshBalanceRequested",
  BalanceUpdated = "balanceUpdated",
  TransactionHistoryUpdated = "transactionHistoryUpdated",
  SolanaTransactionSettled = "solanaTransactionSettled",
}
