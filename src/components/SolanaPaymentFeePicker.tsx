import type { SolanaMintAddress } from "@1shotapi/ows-types";
import { useCallback, useMemo, type ReactNode } from "react";
import { formatUnits } from "viem";

import type {
  ISolanaRelayPaymentOption,
  ISolanaRelayWork,
} from "../lib/interfaces/business";
import { ESolanaRelayBlocker } from "../lib/types/enum/ESolanaRelayBlocker";
import { SolanaRelayBlockedError } from "../lib/types/error";
import type { SolanaLamports } from "../lib/types/primitives/SolanaLamports";
import { useStyle } from "../style/StyleProvider";
import type { IStyleCopyPaymentFee } from "../style/types";
import { useWallet } from "../wallet/WalletProvider";

import { AssetIcon } from "./AssetIcon";
import { PaymentFeeLayout } from "./PaymentFeeLayout";
import { QuoteCountdown } from "./QuoteCountdown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import type { ISolanaFeePayment } from "./useSolanaFeePayment";

export interface ISolanaPaymentFeePickerProps {
  payment: ISolanaFeePayment;
  /**
   * The transaction to price for the relayer; null until the form describes
   * one. The fee is then estimated on the payment transfer alone.
   */
  work: ISolanaRelayWork | null;
  /** Network fee when paying in SOL; null when not known yet. */
  nativeFeeLamports: SolanaLamports | null;
  /** Set when the transaction is already known not to be sponsorable. */
  blocker?: ESolanaRelayBlocker | null;
}

const SOL_DECIMALS = 9;
const NATIVE_VALUE = "native";

const BLOCKER_NOTICE: Record<ESolanaRelayBlocker, keyof IStyleCopyPaymentFee> =
  {
    [ESolanaRelayBlocker.UnsupportedVersion]: "blockedFormatNotice",
    [ESolanaRelayBlocker.LookupTables]: "blockedFormatNotice",
    [ESolanaRelayBlocker.ReservedAccount]: "blockedFormatNotice",
    [ESolanaRelayBlocker.ComputeBudget]: "blockedFormatNotice",
    [ESolanaRelayBlocker.DurableNonce]: "blockedDurableNonceNotice",
    [ESolanaRelayBlocker.ComputeLimit]: "blockedTooLargeNotice",
    [ESolanaRelayBlocker.TooManyInstructions]: "blockedTooLargeNotice",
    [ESolanaRelayBlocker.TooLarge]: "blockedTooLargeNotice",
    [ESolanaRelayBlocker.TooManySigners]: "blockedTooLargeNotice",
  };

/**
 * Network fee for a Solana transaction: pay the 1Shot Relayer in one of its
 * tokens (live quote), or pay the network in SOL.
 */
export function SolanaPaymentFeePicker({
  payment,
  work,
  nativeFeeLamports,
  blocker: knownBlocker = null,
}: ISolanaPaymentFeePickerProps) {
  const { style } = useStyle();
  const copy = style.copy.paymentFee;
  const nativeSymbol = style.copy.solana.assetSymbol;
  const { solanaRelayService, resolveChain } = useWallet();
  const {
    chainId,
    owner,
    options,
    option,
    reportQuote,
    reportBlocked,
    phase,
    finalFeeAtoms,
  } = payment;
  const blocker = knownBlocker ?? payment.blocker;

  // Prices the payment transfer on its own, so a fee shows before the form
  // is complete. The fee barely depends on the rest of the transaction.
  const feeOnlyWork = useMemo(
    () => solanaRelayService.workFromInstructions(chainId, owner, []),
    [chainId, owner, solanaRelayService],
  );

  const getNewQuote = useCallback(async (): Promise<string> => {
    if (option === null) {
      throw new Error("No relayer payment token is selected");
    }
    try {
      const quote = await solanaRelayService.quote(work ?? feeOnlyWork, option);
      reportQuote(work, quote);
      return formatUnits(quote.feeAtoms, option.token.decimals);
    } catch (error: unknown) {
      if (error instanceof SolanaRelayBlockedError) {
        reportBlocked(error.blocker);
      }
      throw error;
    }
  }, [
    feeOnlyWork,
    option,
    reportBlocked,
    reportQuote,
    solanaRelayService,
    work,
  ]);

  const tokenBadge = (item: ISolanaRelayPaymentOption) => (
    <>
      <AssetIcon
        chainId={chainId}
        address={item.token.mint}
        symbol={item.token.symbol}
        size="sm"
      />
      {item.token.symbol}
    </>
  );

  const tokenRow = (item: ISolanaRelayPaymentOption) => (
    <span className="flex min-w-0 items-center gap-2">
      {tokenBadge(item)}
      <span className="text-muted-foreground">
        ({formatUnits(item.balance, item.token.decimals)})
      </span>
    </span>
  );

  const isFinal = phase === "finalFee" && finalFeeAtoms !== null;
  const busy = phase !== "confirm";

  let fee: ReactNode;
  if (!payment.resolved) {
    fee = <span className="font-medium">…</span>;
  } else if (option === null) {
    fee = (
      <span className="font-medium">
        {nativeFeeLamports === null
          ? "—"
          : `~${formatUnits(nativeFeeLamports, SOL_DECIMALS)}`}{" "}
        {nativeSymbol}
      </span>
    );
  } else if (isFinal) {
    fee = (
      <>
        <span>{formatUnits(finalFeeAtoms, option.token.decimals)}</span>
        {tokenBadge(option)}
      </>
    );
  } else {
    fee = (
      <>
        <QuoteCountdown
          key={option.token.mint}
          getNewQuote={getNewQuote}
          paused={busy}
        />
        {tokenBadge(option)}
      </>
    );
  }

  const showSelect = !isFinal && options !== null && options.length > 0;

  return (
    <PaymentFeeLayout
      title={option === null ? copy.nativeTitle : copy.title}
      error={
        payment.insufficient && option !== null
          ? copy.insufficientTokenError.replaceAll(
              "{symbol}",
              option.token.symbol,
            )
          : null
      }
      notice={
        blocker !== null && option === null
          ? copy[BLOCKER_NOTICE[blocker]].replaceAll("{symbol}", nativeSymbol)
          : null
      }
      feeLabel={isFinal ? copy.finalFeeLabel : copy.estimatedFeeLabel}
      fee={fee}
      payWithLabel={showSelect ? copy.payWithLabel : undefined}
      payWith={
        showSelect ? (
          <Select
            value={option === null ? NATIVE_VALUE : option.token.mint}
            disabled={busy}
            onValueChange={(value) => {
              payment.select(
                value === NATIVE_VALUE ? null : (value as SolanaMintAddress),
              );
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={copy.selectTokenPlaceholder}>
                {option === null ? nativeSymbol : tokenRow(option)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="z-[10001]">
              {options.map((item) => (
                <SelectItem
                  key={item.token.mint}
                  value={item.token.mint}
                  disabled={item.balance <= 0n}
                >
                  {tokenRow(item)}
                </SelectItem>
              ))}
              <SelectItem value={NATIVE_VALUE}>{nativeSymbol}</SelectItem>
            </SelectContent>
          </Select>
        ) : isFinal && option !== null ? (
          <span>
            {copy.payWithSummary
              .replace("{symbol}", option.token.symbol)
              .replace(
                "{chainLabel}",
                resolveChain(chainId)?.label ?? String(chainId),
              )}
          </span>
        ) : null
      }
    />
  );
}
