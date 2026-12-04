/** Why a Solana transaction cannot be restructured for the relayer to sponsor. */
export enum ESolanaRelayBlocker {
  /** Version 1 messages are not rebuilt by the wallet. */
  UnsupportedVersion = "UnsupportedVersion",
  /** The message loads accounts from address lookup tables. */
  LookupTables = "LookupTables",
  /** A durable nonce transaction cannot take a fresh blockhash. */
  DurableNonce = "DurableNonce",
  /** The transaction already references the relayer's fee payer or fee receiver. */
  ReservedAccount = "ReservedAccount",
  /** Compute Budget instructions the wallet cannot adjust (repeated, deprecated or undecodable). */
  ComputeBudget = "ComputeBudget",
  /** The transaction needs more compute units than the relayer sponsors. */
  ComputeLimit = "ComputeLimit",
  /** No room left for the payment within the instruction limit. */
  TooManyInstructions = "TooManyInstructions",
  /** The payment does not fit within the transaction size limit. */
  TooLarge = "TooLarge",
  /** More required signers than the relayer sponsors. */
  TooManySigners = "TooManySigners",
}
