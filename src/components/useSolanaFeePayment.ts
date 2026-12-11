import {
  OwsUserRejectedError,
  type SolanaAccountAddress,
  type SolanaChainId,
  type SolanaMintAddress,
  type SolanaTransactionHash,
} from "@1shotapi/ows-types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type {
  ISolanaNativeSendHook,
  ISolanaRelayPaymentOption,
  ISolanaRelayQuote,
  ISolanaRelayWork,
} from "../lib/interfaces/business";
import type { ESolanaRelayBlocker } from "../lib/types/enum/ESolanaRelayBlocker";
import { useStyle } from "../style/StyleProvider";
import { useWallet } from "../wallet/WalletProvider";

export type SolanaFeePaymentPhase =
  "confirm" | "signing" | "finalFee" | "submitting";

/** `mint` null pays the network fee in SOL, without the relayer. */
interface IFeeChoice {
  mint: SolanaMintAddress | null;
}

interface IPricedWork {
  work: ISolanaRelayWork;
  quote: ISolanaRelayQuote;
}

const NO_OPTIONS: ISolanaRelayPaymentOption[] = [];

/**
 * How the network fee of a Solana transaction is paid: a token through the
 * 1Shot Relayer, or SOL through the wallet's own send path. Holds the choice,
 * the latest relayer price, and the sign → final fee → submit phases.
 * `SolanaPaymentFeePicker` renders it and feeds it quotes.
 *
 * Pass `relayable` false for a transaction the relayer cannot sponsor: SOL is
 * then the only payment and the relayer is not asked for its tokens.
 * `excludedMint` is a token that cannot pay for this transaction (the one
 * whose account the transaction closes).
 */
export function useSolanaFeePayment(
  chainId: SolanaChainId,
  owner: SolanaAccountAddress,
  relayable = true,
  excludedMint: SolanaMintAddress | null = null,
) {
  const { solanaRelayService } = useWallet();
  const { signingMessage, waitingMessage, finalFeeNotice } =
    useStyle().style.copy.relayerSubmit;

  const [loadedOptions, setOptions] = useState<
    ISolanaRelayPaymentOption[] | null
  >(null);
  const [blocker, setBlocker] = useState<ESolanaRelayBlocker | null>(null);
  // Once pricing finds the transaction cannot be sponsored, no token is offered.
  const options =
    blocker !== null && loadedOptions !== null ? NO_OPTIONS : loadedOptions;
  const [choice, setChoice] = useState<IFeeChoice | null>(null);
  const userChoseRef = useRef(false);
  const [fees, setFees] = useState<Record<string, bigint>>({});
  const [priced, setPriced] = useState<IPricedWork | null>(null);
  const [phase, setPhase] = useState<SolanaFeePaymentPhase>("confirm");
  const [finalFeeAtoms, setFinalFeeAtoms] = useState<bigint | null>(null);
  const finalFeeGateRef = useRef<{
    resolve: () => void;
    reject: (error: Error) => void;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (
      relayable
        ? solanaRelayService.getPaymentOptions(chainId, owner)
        : Promise.resolve(NO_OPTIONS)
    )
      .catch((): ISolanaRelayPaymentOption[] => NO_OPTIONS)
      .then((accepted) => {
        if (cancelled) return;
        const loaded = accepted.filter(
          (item) => item.token.mint !== excludedMint,
        );
        setOptions(loaded);
        // Prefer a relayer token the user holds; the first quote confirms
        // the balance covers the fee (see reportQuote).
        setChoice({
          mint: loaded.find((item) => item.balance > 0n)?.token.mint ?? null,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [chainId, excludedMint, owner, relayable, solanaRelayService]);

  useEffect(() => {
    return () => {
      finalFeeGateRef.current?.reject(new OwsUserRejectedError("Cancelled"));
    };
  }, []);

  const option = useMemo(
    () =>
      choice?.mint
        ? (options?.find((item) => item.token.mint === choice.mint) ?? null)
        : null,
    [choice, options],
  );

  /** Latest relayer fee for the chosen token; null for SOL or before a quote. */
  const feeAtoms = option ? (fees[option.token.mint] ?? null) : null;
  const insufficient =
    option !== null && feeAtoms !== null && feeAtoms > option.balance;

  const select = useCallback((mint: SolanaMintAddress | null) => {
    userChoseRef.current = true;
    setChoice({ mint });
  }, []);

  /** Pricing found the relayer cannot sponsor this transaction: fall back to SOL. */
  const reportBlocked = useCallback((found: ESolanaRelayBlocker) => {
    setBlocker(found);
    setChoice({ mint: null });
  }, []);

  /**
   * Record a relayer price. `work` is null for a price taken before the form
   * describes a transaction; such a price cannot be sent with.
   */
  const reportQuote = useCallback(
    (work: ISolanaRelayWork | null, quote: ISolanaRelayQuote) => {
      const { mint } = quote.option.token;
      setFees((prev) => ({ ...prev, [mint]: quote.feeAtoms }));
      if (work !== null) setPriced({ work, quote });
      if (quote.feeAtoms <= quote.option.balance || userChoseRef.current) {
        return;
      }
      // The default cannot cover its fee: fall through to the next token the
      // user holds, then to SOL.
      setChoice((current) => {
        if (current?.mint !== mint || !options) return current;
        const next = options
          .slice(options.indexOf(quote.option) + 1)
          .find((item) => item.balance > 0n);
        return { mint: next?.token.mint ?? null };
      });
    },
    [options],
  );

  /** The price `work` can be sent with now, or null. */
  const quoteFor = useCallback(
    (work: ISolanaRelayWork | null): ISolanaRelayQuote | null =>
      work !== null &&
      option !== null &&
      priced !== null &&
      priced.work === work &&
      priced.quote.option === option &&
      priced.quote.feeAtoms <= option.balance
        ? priced.quote
        : null,
    [option, priced],
  );

  /** True when Send may be enabled as far as the network fee is concerned. */
  const isReady = useCallback(
    (work: ISolanaRelayWork | null): boolean =>
      phase === "confirm" &&
      choice !== null &&
      (choice.mint === null || quoteFor(work) !== null),
    [choice, phase, quoteFor],
  );

  /**
   * Send with the chosen fee payment: `work` through the relayer, or
   * `sendNative` when the fee is paid in SOL. A relayed send resolves with
   * the transaction id once it is confirmed, or as soon as the id is known
   * when `waitForConfirmation` is false.
   */
  const send = useCallback(
    async (
      work: ISolanaRelayWork | null,
      sendNative: (
        hook?: ISolanaNativeSendHook,
      ) => Promise<SolanaTransactionHash>,
      waitForConfirmation = true,
    ): Promise<SolanaTransactionHash> => {
      setPhase("signing");
      try {
        if (choice?.mint === null) {
          return await sendNative({
            onBroadcast: () => setPhase("submitting"),
          });
        }
        const quote = quoteFor(work);
        if (work === null || quote === null) {
          throw new Error("The network fee quote is not ready");
        }
        const result = await solanaRelayService.send(
          work,
          quote,
          waitForConfirmation,
          {
            onAwaitingConfirmation: () => setPhase("submitting"),
            onFinalFeeRequired: (nextFeeAtoms) =>
              new Promise<void>((resolve, reject) => {
                setFinalFeeAtoms(nextFeeAtoms);
                setPhase("finalFee");
                finalFeeGateRef.current = { resolve, reject };
              }),
          },
        );
        return result.signature;
      } finally {
        finalFeeGateRef.current = null;
        setFinalFeeAtoms(null);
        setPhase("confirm");
      }
    },
    [choice, quoteFor, solanaRelayService],
  );

  const confirmFinalFee = useCallback(() => {
    if (!finalFeeGateRef.current) return;
    setPhase("signing");
    finalFeeGateRef.current.resolve();
    finalFeeGateRef.current = null;
  }, []);

  /** Decline the raised fee; the pending `send` rejects with `OwsUserRejectedError`. */
  const rejectFinalFee = useCallback(() => {
    finalFeeGateRef.current?.reject(new OwsUserRejectedError("Cancelled"));
    finalFeeGateRef.current = null;
  }, []);

  const statusMessage =
    phase === "signing"
      ? signingMessage
      : phase === "submitting"
        ? waitingMessage
        : phase === "finalFee"
          ? finalFeeNotice
          : null;

  return {
    chainId,
    owner,
    /** Tokens the relayer accepts; null while loading, empty when it is unavailable. */
    options,
    /** False until the default payment method is known. */
    resolved: choice !== null,
    /** The chosen relayer token, or null for SOL. */
    option,
    feeAtoms,
    insufficient,
    /** Why the relayer cannot sponsor the transaction, once pricing found out. */
    blocker,
    select,
    reportQuote,
    reportBlocked,
    quoteFor,
    isReady,
    phase,
    finalFeeAtoms,
    statusMessage,
    send,
    confirmFinalFee,
    rejectFinalFee,
  };
}

export type ISolanaFeePayment = ReturnType<typeof useSolanaFeePayment>;
