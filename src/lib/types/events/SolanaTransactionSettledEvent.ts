import type { SolanaChainId } from "@1shotapi/ows-types";

import { EWalletEventKind } from "../enum/EWalletEventKind";

/** A Solana send has confirmed. The asset view should re-read balances. */
export class SolanaTransactionSettledEvent {
  readonly kind = EWalletEventKind.SolanaTransactionSettled as const;
  constructor(public readonly chainId: SolanaChainId) {}
}
