import {
  OwsUserRejectedError,
  type SolanaAccountAddress,
  type SolanaChainId,
} from "@1shotapi/ows-types";
import { useEffect, useState } from "react";
import { formatUnits } from "viem";

import { Button } from "@/components/ui/button";

import type { ISolanaRelayWork } from "../lib/interfaces/business";
import type { SolanaTrackedAsset } from "../lib/types/domain";
import { useStyle } from "../style/StyleProvider";
import { useWallet } from "../wallet/WalletProvider";

import { SolanaPaymentFeePicker } from "./SolanaPaymentFeePicker";
import { useSolanaFeePayment } from "./useSolanaFeePayment";

export interface ISolanaCloseAccountProps {
  chainId: SolanaChainId;
  owner: SolanaAccountAddress;
  /** A tracked token whose account is empty. */
  asset: SolanaTrackedAsset;
  onClosed: () => void;
}

const SOL_DECIMALS = 9;

function failureMessage(err: unknown): string {
  return err instanceof Error ? err.message : "";
}

/**
 * Close an empty token account and stop tracking the token; the rent comes
 * back to the owner. The network fee is paid in SOL, or to the 1Shot Relayer
 * in a token other than the one being closed.
 */
export function SolanaCloseAccount({
  chainId,
  owner,
  asset,
  onClosed,
}: ISolanaCloseAccountProps) {
  const solanaCopy = useStyle().style.copy.solana;
  const { solanaService, solanaRelayService, closeSolanaAtaAndUntrack } =
    useWallet();
  const mint = asset.address;
  const payment = useSolanaFeePayment(chainId, owner, true, mint);
  const sponsored = payment.option !== null;

  const [work, setWork] = useState<ISolanaRelayWork | null>(null);
  const [busy, setBusy] = useState(false);
  /** A failure's own message; empty when it gave none. */
  const [failure, setFailure] = useState<string | null>(null);

  // The relayer prices the close, so it is prepared before the button is used.
  useEffect(() => {
    if (!sponsored) return;
    let cancelled = false;
    void solanaService
      .buildCloseAtaInstructions({ chainId, owner, mint })
      .then((instructions) => {
        if (cancelled) return;
        setWork(
          solanaRelayService.workFromInstructions(chainId, owner, instructions),
        );
      })
      .catch((err: unknown) => {
        if (!cancelled) setFailure(failureMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [chainId, mint, owner, solanaRelayService, solanaService, sponsored]);

  const awaitingFinalFee = payment.phase === "finalFee";

  const close = async () => {
    setBusy(true);
    setFailure(null);
    try {
      await closeSolanaAtaAndUntrack(chainId, mint, owner, () =>
        payment.send(work, async () => {
          const result = await solanaService.closeAta({ chainId, owner, mint });
          return result.signature;
        }),
      );
      onClosed();
    } catch (err: unknown) {
      // Declining a raised fee leaves the account open, without an error.
      if (!(err instanceof OwsUserRejectedError)) {
        setFailure(failureMessage(err));
      }
    } finally {
      setBusy(false);
    }
  };

  const error =
    failure === null
      ? null
      : failure === ""
        ? solanaCopy.closeAtaFailedError
        : /empty|must be empty|balance/i.test(failure)
          ? solanaCopy.closeAtaMustEmptyError
          : failure;

  return (
    <>
      <p className="text-muted-foreground m-0 text-center text-sm leading-relaxed">
        {solanaCopy.closeAtaBody.replace(
          "{rent}",
          formatUnits(solanaService.estimateAtaRentLamports(), SOL_DECIMALS),
        )}
      </p>
      <div className="w-full">
        <SolanaPaymentFeePicker
          payment={payment}
          work={work}
          nativeFeeLamports={solanaService.estimateTransferFeeLamports()}
        />
      </div>
      {payment.statusMessage ? (
        <p className="text-muted-foreground m-0 text-center text-sm">
          {payment.statusMessage}
        </p>
      ) : null}
      <div className="flex items-center justify-center gap-2">
        {awaitingFinalFee ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={payment.rejectFinalFee}
          >
            {solanaCopy.addAssetCancelLabel}
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          disabled={
            awaitingFinalFee ? false : busy || !payment.isReady(work)
          }
          onClick={
            awaitingFinalFee
              ? payment.confirmFinalFee
              : () => {
                  void close();
                }
          }
        >
          {busy && !awaitingFinalFee
            ? solanaCopy.closeAtaBusyLabel
            : solanaCopy.closeAtaLabel}
        </Button>
      </div>
      {error ? <p className="text-destructive m-0 text-sm">{error}</p> : null}
    </>
  );
}
