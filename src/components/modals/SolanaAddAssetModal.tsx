import {
  OwsUserRejectedError,
  SolanaAddressUtils,
  type SolanaAccountAddress,
  type SolanaChainId,
  type SolanaMintAddress,
} from "@1shotapi/ows-types";
import { useEffect, useMemo, useState } from "react";
import { formatUnits } from "viem";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type {
  ISolanaAtaPlan,
  ISolanaEnsureAtaResult,
  ISolanaRelayWork,
} from "../../lib/interfaces/business";
import { ESolanaSendAmountIssue } from "../../lib/types/enum/ESolanaSendAmountIssue";
import { SolanaSendAmountError } from "../../lib/types/error";
import { useStyle } from "../../style/StyleProvider";
import { useWallet } from "../../wallet/WalletProvider";
import { Modal } from "../Modal";
import { SolanaPaymentFeePicker } from "../SolanaPaymentFeePicker";
import { useSolanaFeePayment } from "../useSolanaFeePayment";

export interface ISolanaAddAssetModalProps {
  chainId: SolanaChainId;
  owner: SolanaAccountAddress;
  onClose: () => void;
  onAdded: () => void;
}

/** The token account of one mint, looked up while the user fills the form. */
interface IMintAccount {
  mint: SolanaMintAddress;
  plan: ISolanaAtaPlan;
  /** Creating the account as the relayer would sponsor it; null when it exists. */
  work: ISolanaRelayWork | null;
}

/**
 * Mint address → rent consent → ensureAta + track (any SPL mint). The network
 * fee is paid in SOL, or to the 1Shot Relayer in a token; the account's rent
 * is always paid in SOL.
 */
export function SolanaAddAssetModal({
  chainId,
  owner,
  onClose,
  onAdded,
}: ISolanaAddAssetModalProps) {
  const { style } = useStyle();
  const solanaCopy = style.copy.solana;
  const { addSolanaTrackedAsset, solanaService, solanaRelayService } =
    useWallet();
  const payment = useSolanaFeePayment(chainId, owner);
  const sponsored = payment.option !== null;

  const [mintInput, setMintInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<IMintAccount | null>(null);

  const rentLamports = solanaService.estimateAtaRentLamports();
  const rentLabel = formatUnits(rentLamports, 9);

  const parsedMint = useMemo((): SolanaMintAddress | null => {
    const trimmed = mintInput.trim();
    if (!trimmed) return null;
    try {
      return SolanaAddressUtils.asMintAddress(trimmed);
    } catch {
      return null;
    }
  }, [mintInput]);

  const mintError = useMemo(() => {
    const trimmed = mintInput.trim();
    if (!trimmed) return null;
    if (!parsedMint) return solanaCopy.invalidMintError;
    return null;
  }, [mintInput, parsedMint, solanaCopy.invalidMintError]);

  // The relayer prices the account creation, so it is prepared before submit.
  // Paying in SOL needs none of this: the wallet builds it when sending.
  useEffect(() => {
    if (parsedMint === null || !sponsored) return;
    let cancelled = false;
    void solanaService
      .buildEnsureAtaInstructions({ chainId, owner, mint: parsedMint })
      .then((plan) => {
        if (cancelled) return;
        setLoaded({
          mint: parsedMint,
          plan,
          work: plan.exists
            ? null
            : solanaRelayService.workFromInstructions(
                chainId,
                owner,
                plan.instructions,
              ),
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : solanaCopy.addAssetFailedError,
        );
      });
    return () => {
      cancelled = true;
    };
  }, [
    chainId,
    owner,
    parsedMint,
    solanaCopy.addAssetFailedError,
    solanaRelayService,
    solanaService,
    sponsored,
  ]);

  const account =
    sponsored && loaded !== null && loaded.mint === parsedMint ? loaded : null;
  const relayWork = account?.work ?? null;
  /** Nothing to send: the asset is only added to the list. */
  const accountExists = account?.plan.exists ?? false;
  const awaitingFinalFee = payment.phase === "finalFee";

  const canSubmit =
    Boolean(parsedMint) &&
    !mintError &&
    !busy &&
    (accountExists || payment.isReady(relayWork));

  /** Create the token account through the relayer; the rent is still paid in SOL. */
  const createSponsored = async (
    plan: ISolanaAtaPlan,
    work: ISolanaRelayWork,
  ): Promise<ISolanaEnsureAtaResult> => {
    await solanaService.assertSponsoredSpend(chainId, owner, plan.rentLamports);
    const signature = await payment.send(work, () =>
      Promise.reject(new Error("The network fee payment changed")),
    );
    return {
      ataAddress: plan.ataAddress,
      created: true,
      signature,
      rentLamports: plan.rentLamports,
    };
  };

  const onSubmit = async () => {
    if (!parsedMint) return;
    setBusy(true);
    setError(null);
    try {
      await addSolanaTrackedAsset(
        chainId,
        parsedMint,
        account !== null && relayWork !== null
          ? { ensureAta: () => createSponsored(account.plan, relayWork) }
          : undefined,
      );
      onAdded();
      onClose();
    } catch (err: unknown) {
      if (err instanceof SolanaSendAmountError) {
        setError(
          err.issue === ESolanaSendAmountIssue.SenderBelowRentMinimum
            ? solanaCopy.senderRentReserveError.replaceAll(
                "{minimum}",
                formatUnits(err.requirements.rentExemptMinimumLamports, 9),
              )
            : solanaCopy.addAssetInsufficientSolError,
        );
      } else if (!(err instanceof OwsUserRejectedError)) {
        // Declining a raised fee returns to the form without an error.
        setError(
          err instanceof Error ? err.message : solanaCopy.addAssetFailedError,
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={solanaCopy.addAssetTitle}
      onBackdropDismiss={busy ? undefined : onClose}
      actions={[
        {
          label: solanaCopy.addAssetCancelLabel,
          variant: "secondary",
          onClick: awaitingFinalFee ? payment.rejectFinalFee : onClose,
          disabled: busy && !awaitingFinalFee,
        },
        {
          label:
            busy && !awaitingFinalFee
              ? solanaCopy.addAssetBusyLabel
              : solanaCopy.addAssetSubmitLabel,
          variant: "primary",
          disabled: !canSubmit && !awaitingFinalFee,
          onClick: awaitingFinalFee
            ? payment.confirmFinalFee
            : () => {
                void onSubmit();
              },
        },
      ]}
    >
      <div className="text-foreground flex flex-col gap-4">
        <p className="text-muted-foreground m-0 text-sm leading-relaxed">
          {solanaCopy.addAssetBody}
        </p>
        <p className="text-muted-foreground m-0 text-sm">
          {solanaCopy.addAssetRentWarning.replace("{rent}", rentLabel)}
        </p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="add-solana-mint">{solanaCopy.mintAddressLabel}</Label>
          <Input
            id="add-solana-mint"
            value={mintInput}
            placeholder={solanaCopy.mintAddressPlaceholder}
            autoComplete="off"
            spellCheck={false}
            autoFocus
            disabled={busy}
            onChange={(event) => {
              setMintInput(event.target.value);
              setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && canSubmit) {
                event.preventDefault();
                void onSubmit();
              }
            }}
          />
          {mintError ? (
            <p className="text-destructive m-0 text-sm">{mintError}</p>
          ) : null}
        </div>
        {accountExists ? null : (
          <SolanaPaymentFeePicker
            payment={payment}
            work={relayWork}
            nativeFeeLamports={solanaService.estimateTransferFeeLamports()}
          />
        )}
        {payment.statusMessage ? (
          <p className="text-muted-foreground m-0 text-sm">
            {payment.statusMessage}
          </p>
        ) : null}
        {error ? <p className="text-destructive m-0 text-sm">{error}</p> : null}
      </div>
    </Modal>
  );
}
