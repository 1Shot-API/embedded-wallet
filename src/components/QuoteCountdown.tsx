import { useEffect, useRef, useState } from "react";

import { cn } from "../lib/utils";
import { useStyle } from "../style/StyleProvider";

export interface IQuoteCountdownProps {
  /** Fetch/format the display value. Called on mount and when the TTL elapses. */
  getNewQuote: () => Promise<string>;
  /** Seconds the quote is considered good. Default 15. */
  ttlSeconds?: number;
  /** Pause countdown (e.g. while submit is in flight). */
  paused?: boolean;
  className?: string;
}

const DEFAULT_TTL_SECONDS = 15;

/**
 * Shows a parent-formatted quote string plus a live TTL countdown.
 * Calls {@link IQuoteCountdownProps.getNewQuote} on mount and when the timer elapses.
 */
export function QuoteCountdown({
  getNewQuote,
  ttlSeconds = DEFAULT_TTL_SECONDS,
  paused = false,
  className,
}: IQuoteCountdownProps) {
  const copy = useStyle().style.copy.paymentFee;
  const quoteFailedErrorRef = useRef(copy.quoteFailedError);
  useEffect(() => {
    quoteFailedErrorRef.current = copy.quoteFailedError;
  }, [copy.quoteFailedError]);

  const [value, setValue] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(ttlSeconds);
  // Mirror of `secondsLeft` so the interval can decide when to refresh without
  // running side effects inside a state updater (React may call updaters twice).
  const secondsLeftRef = useRef(ttlSeconds);
  const setSeconds = (seconds: number) => {
    secondsLeftRef.current = seconds;
    setSecondsLeft(seconds);
  };
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getNewQuoteRef = useRef(getNewQuote);
  useEffect(() => {
    getNewQuoteRef.current = getNewQuote;
  }, [getNewQuote]);

  const generationRef = useRef(0);
  const inFlightRef = useRef(false);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const refresh = async (resetTimer: boolean): Promise<void> => {
    if (inFlightRef.current) return;
    const generation = ++generationRef.current;
    inFlightRef.current = true;
    setUpdating(true);
    try {
      const next = await getNewQuoteRef.current();
      if (generation !== generationRef.current) return;
      setValue(next);
      setError(null);
      if (resetTimer) {
        setSeconds(ttlSeconds);
      }
    } catch (err: unknown) {
      if (generation !== generationRef.current) return;
      setError(
        err instanceof Error ? err.message : quoteFailedErrorRef.current,
      );
      if (resetTimer) {
        setSeconds(ttlSeconds);
      }
    } finally {
      if (generation === generationRef.current) {
        inFlightRef.current = false;
        setUpdating(false);
      }
    }
  };

  // Initial + when getNewQuote identity / ttl changes: fetch immediately.
  useEffect(() => {
    void refresh(true);
    return () => {
      // Orphan any in-flight fetch: its result and its `finally` are ignored (generation
      // mismatch), so release the in-flight latch here or the next refresh is skipped forever.
      generationRef.current += 1;
      inFlightRef.current = false;
    };
    // Intentionally depend on getNewQuote so token/key remounts refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh closes over refs
  }, [getNewQuote, ttlSeconds]);

  // 1s tick; at 0 refresh and reset.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (pausedRef.current || inFlightRef.current) return;
      const next = secondsLeftRef.current - 1;
      if (next <= 0) {
        setSeconds(0);
        void refresh(true);
        return;
      }
      setSeconds(next);
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- interval uses refs
  }, [ttlSeconds]);

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5",
        className,
      )}
    >
      <span
        className={cn(
          "font-medium",
          updating && value ? "opacity-70" : undefined,
        )}
      >
        {value ?? (updating ? "…" : "—")}
      </span>
      {value ? (
        <span className="text-muted-foreground text-xs font-normal">
          {updating && !error
            ? copy.quoteUpdatingLabel
            : copy.quoteValidLabel.replace(
                "{seconds}",
                String(Math.max(secondsLeft, 0)),
              )}
        </span>
      ) : null}
      {error ? (
        <span className="text-destructive text-xs font-normal" role="alert">
          {error}
        </span>
      ) : null}
    </span>
  );
}
