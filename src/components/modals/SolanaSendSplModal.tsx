import {
  EChainTechnology,
  OwsUserRejectedError,
  type SolanaAccountAddress,
  type SolanaChainId,
  type SolanaMintAddress,
  type SolanaTransactionHash,
} from "@1shotapi/ows-types";
import { useEffect, useMemo, useState } from "react";
import { formatUnits, parseUnits } from "viem";

import type { ISolanaRelayWork } from "../../lib/interfaces/business";
import type { TrackedAsset } from "../../lib/types/domain";
import { ESolanaSendAmountIssue } from "../../lib/types/enum/ESolanaSendAmountIssue";
import { SolanaSendAmountError } from "../../lib/types/error";
import type { SolanaLamports } from "../../lib/types/primitives/SolanaLamports";
import { useStyle } from "../../style/StyleProvider";
import { useWallet } from "../../wallet/WalletProvider";
import { AddressInput, type AddressInputValue } from "../AddressInput";
import { Modal } from "../Modal";
import { SolanaPaymentFeePicker } from "../SolanaPaymentFeePicker";
import { TokenAmountInput } from "../TokenAmountInput";
import { TransactionInFlight } from "../TransactionInFlight";
import { useDebouncedValue } from "../useDebouncedValue";
import { useSolanaFeePayment } from "../useSolanaFeePayment";

import { SentTransactionModal } from "./SentTransactionModal";

export interface ISolanaSendSplModalProps {
  chainId: SolanaChainId;
  fromAddress: SolanaAccountAddress;
  asset: TrackedAsset;
  onClose: () => void;
  onSuccess: (signature: SolanaTransactionHash) => void;
}

/** Wait for typing to pause before pricing the transaction with the relayer. */
const QUOTE_DEBOUNCE_MS = 400;

/** A send as the relayer would sponsor it, built for one recipient and amount. */
interface IRelayPlan {
  recipient: SolanaAccountAddress;
  amount: bigint;
  work: ISolanaRelayWork;
  /** SOL rent the sender pays for a new recipient token account, or 0. */
  rentLamports: SolanaLamports;
}

function parseAtoms(raw: string, decimals: number): bigint | null {
  try {
    const parsed = parseUnits(raw.trim(), decimals);
    return parsed > 0n ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * SPL send with CreateIdempotent + rent warning when recipient ATA is missing.
 * The network fee is paid in SOL, or to the 1Shot Relayer in a token; rent
 * for a new recipient token account is always paid in SOL.
 */
export function SolanaSendSplModal({
  chainId,
  fromAddress,
  asset,
  onClose,
  onSuccess,
}: ISolanaSendSplModalProps) {
  const { style } = useStyle();
  const transfer = style.copy.transferTokens;
  const solanaCopy = style.copy.solana;
  const paymentFeeCopy = style.copy.paymentFee;
  const { signingMessage, waitingMessage } = style.copy.relayerSubmit;
  const {
    addressUtils,
    solanaService,
    solanaRelayService,
    resolveChain,
    recordSentActivity,
  } = useWallet();
  const payment = useSolanaFeePayment(chainId, fromAddress);
  const sponsored = payment.option !== null;
  const mint = asset.address as SolanaMintAddress;
  // Paying the fee in the token being sent: both come out of one balance.
  const feeInSentToken = payment.option?.token.mint === mint;
  const feeAtoms = feeInSentToken ? payment.feeAtoms : 0n;

  const [amount, setAmount] = useState("");
  const [recipientText, setRecipientText] = useState("");
  const [recipient, setRecipient] = useState<AddressInputValue>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentSignature, setSentSignature] =
    useState<SolanaTransactionHash | null>(null);
  const [destNeedsAta, setDestNeedsAta] = useState(false);
  const [relayPlan, setRelayPlan] = useState<IRelayPlan | null>(null);

  const recipientAddress =
    recipient && typeof recipient === "string"
      ? (recipient as SolanaAccountAddress)
      : null;

  const rentLamports = solanaService.estimateAtaRentLamports();
  const rentLabel = formatUnits(rentLamports, 9);

  const amountError = useMemo(() => {
    const trimmed = amount.trim();
    if (!trimmed) return null;
    let parsed: bigint;
    try {
      parsed = parseUnits(trimmed, asset.decimals);
    } catch {
      return transfer.invalidAmountError;
    }
    if (parsed <= 0n) return transfer.invalidAmountError;
    if (asset.balance !== null && parsed > asset.balance) {
      return transfer.insufficientBalanceError;
    }
    if (
      asset.balance !== null &&
      payment.option !== null &&
      feeAtoms !== null &&
      parsed + feeAtoms > asset.balance
    ) {
      return paymentFeeCopy.amountPlusFeeError
        .replaceAll("{fee}", formatUnits(feeAtoms, asset.decimals))
        .replaceAll("{symbol}", asset.symbol);
    }
    return null;
  }, [
    amount,
    asset.balance,
    asset.decimals,
    asset.symbol,
    feeAtoms,
    payment.option,
    paymentFeeCopy,
    transfer,
  ]);

  const amountAtoms = useMemo(
    () => parseAtoms(amount, asset.decimals),
    [amount, asset.decimals],
  );
  const quotedAmountAtoms = useDebouncedValue(amountAtoms, QUOTE_DEBOUNCE_MS);
  // While typing, the relayer keeps pricing the last settled amount.
  const amountSettled = quotedAmountAtoms === amountAtoms;

  // Until the fee is known, a send in the fee's own token cannot be checked
  // against the balance; the picker prices the fee on its own first.
  const canPlanRelay =
    sponsored &&
    recipientAddress !== null &&
    quotedAmountAtoms !== null &&
    feeAtoms !== null &&
    !amountError;

  useEffect(() => {
    if (
      !canPlanRelay ||
      recipientAddress === null ||
      quotedAmountAtoms === null
    ) {
      return;
    }
    let cancelled = false;
    void solanaService
      .buildSendSplInstructions({
        chainId,
        from: fromAddress,
        to: recipientAddress,
        mint,
        amount: quotedAmountAtoms,
        decimals: asset.decimals,
      })
      .then((plan) => {
        if (cancelled) return;
        setRelayPlan({
          recipient: recipientAddress,
          amount: quotedAmountAtoms,
          work: solanaRelayService.workFromInstructions(
            chainId,
            fromAddress,
            plan.instructions,
          ),
          rentLamports: plan.rentLamports,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setRelayPlan(null);
        setSubmitError(
          err instanceof Error ? err.message : transfer.sendFailedError,
        );
      });
    return () => {
      cancelled = true;
    };
  }, [
    asset.decimals,
    canPlanRelay,
    chainId,
    fromAddress,
    mint,
    quotedAmountAtoms,
    recipientAddress,
    solanaRelayService,
    solanaService,
    transfer.sendFailedError,
  ]);

  // A plan built for an earlier recipient or amount is not this transaction.
  const currentPlan =
    canPlanRelay &&
    relayPlan !== null &&
    relayPlan.recipient === recipientAddress &&
    relayPlan.amount === quotedAmountAtoms
      ? relayPlan
      : null;
  const relayWork = currentPlan?.work ?? null;

  const maxAtoms =
    asset.balance !== null && feeAtoms !== null && asset.balance > feeAtoms
      ? asset.balance - feeAtoms
      : null;

  useEffect(() => {
    if (!recipient || typeof recipient !== "string") {
      setDestNeedsAta(false);
      return;
    }
    let cancelled = false;
    void solanaService
      .recipientAtaExists(
        chainId,
        recipient as SolanaAccountAddress,
        asset.address as SolanaMintAddress,
      )
      .then(({ exists }) => {
        if (!cancelled) setDestNeedsAta(!exists);
      })
      .catch(() => {
        if (!cancelled) setDestNeedsAta(false);
      });
    return () => {
      cancelled = true;
    };
  }, [asset.address, chainId, recipient, solanaService]);

  const canSubmit =
    !busy &&
    recipientAddress !== null &&
    amountAtoms !== null &&
    !amountError &&
    (!sponsored || amountSettled) &&
    payment.isReady(relayWork);

  const title = solanaCopy.sendSplTitle.replace("{symbol}", asset.symbol);
  const chainLabel = resolveChain(chainId)?.label ?? solanaCopy.assetName;

  const handleSend = async () => {
    if (recipientAddress === null || amountAtoms === null) return;
    setBusy(true);
    setSubmitError(null);
    try {
      if (currentPlan !== null && currentPlan.rentLamports > 0n) {
        // The relayer pays the network fee, not rent for a new account.
        await solanaService.assertSponsoredSpend(
          chainId,
          fromAddress,
          currentPlan.rentLamports,
        );
      }
      const signature = await payment.send(relayWork, async (hook) => {
        const result = await solanaService.sendSpl(
          {
            chainId,
            from: fromAddress,
            to: recipientAddress,
            mint,
            amount: amountAtoms,
            decimals: asset.decimals,
          },
          hook,
        );
        return result.signature;
      });
      await recordSentActivity({
        chainId,
        tokenAddress: mint,
        owner: fromAddress,
        to: recipientAddress,
        amount: amountAtoms,
        decimals: asset.decimals,
        hash: signature,
      });
      setSentSignature(signature);
      onSuccess(signature);
    } catch (err: unknown) {
      if (err instanceof OwsUserRejectedError) {
        // Declining a raised fee returns to the form without an error.
      } else if (err instanceof SolanaSendAmountError) {
        setSubmitError(
          err.issue === ESolanaSendAmountIssue.SenderBelowRentMinimum
            ? solanaCopy.senderRentReserveError.replaceAll(
                "{minimum}",
                formatUnits(err.requirements.rentExemptMinimumLamports, 9),
              )
            : destNeedsAta
              ? solanaCopy.insufficientSolForAtaError
              : transfer.insufficientBalanceError,
        );
      } else {
        setSubmitError(
          err instanceof Error ? err.message : transfer.sendFailedError,
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const awaitingFinalFee = payment.phase === "finalFee";

  if (sentSignature) {
    return (
      <SentTransactionModal
        chainId={chainId}
        transactionHash={sentSignature}
        onClose={onClose}
      />
    );
  }

  if (busy && !awaitingFinalFee) {
    return (
      <Modal title={title}>
        <TransactionInFlight
          status={
            payment.phase === "submitting" ? waitingMessage : signingMessage
          }
          entries={[
            {
              amount: amount.trim(),
              symbol: asset.symbol,
              chainLabel,
              recipient: recipientAddress ?? recipientText,
              recipientLabel: transfer.recipientLabel,
            },
          ]}
        />
      </Modal>
    );
  }

  return (
    <Modal
      title={title}
      onBackdropDismiss={busy ? undefined : onClose}
      actions={[
        {
          label: transfer.cancelLabel,
          variant: "secondary",
          disabled: busy && !awaitingFinalFee,
          onClick: awaitingFinalFee ? payment.rejectFinalFee : onClose,
        },
        {
          label: transfer.sendLabel,
          variant: "primary",
          disabled: !canSubmit && !awaitingFinalFee,
          onClick: awaitingFinalFee
            ? payment.confirmFinalFee
            : () => {
                void handleSend();
              },
        },
      ]}
    >
      <p className="text-muted-foreground m-0">
        {transfer.body.replace("{chainLabel}", chainLabel)}
      </p>
      {asset.balance !== null ? (
        <p className="text-muted-foreground m-0 mt-2 text-sm">
          {formatUnits(asset.balance, asset.decimals)} {asset.symbol}
        </p>
      ) : null}

      <div className="mt-4 flex flex-col gap-4">
        <TokenAmountInput
          value={amount}
          onChange={(next) => {
            setAmount(next);
            setSubmitError(null);
          }}
          label={transfer.amountLabel}
          placeholder={transfer.amountPlaceholder}
          symbol={asset.symbol}
          disabled={busy}
          error={amountError}
          maxLabel={solanaCopy.sendMaxLabel}
          onMax={
            maxAtoms === null
              ? undefined
              : () => {
                  setAmount(formatUnits(maxAtoms, asset.decimals));
                  setSubmitError(null);
                }
          }
        />
        <AddressInput
          technology={EChainTechnology.Solana}
          chainId={chainId}
          addressUtils={addressUtils}
          value={recipientText}
          onChange={setRecipientText}
          onValidated={setRecipient}
          label={transfer.recipientLabel}
          placeholder={solanaCopy.recipientPlaceholder}
          scanQrLabel={transfer.scanQrLabel}
          invalidAddressError={solanaCopy.invalidAddressError}
          disabled={busy}
        />
        {destNeedsAta ? (
          <p className="text-muted-foreground m-0 text-sm leading-relaxed">
            {solanaCopy.createRecipientAtaWarning.replace("{rent}", rentLabel)}
          </p>
        ) : null}
        <SolanaPaymentFeePicker
          payment={payment}
          work={relayWork}
          nativeFeeLamports={solanaService.estimateTransferFeeLamports()}
        />
        {payment.statusMessage ? (
          <p className="text-muted-foreground m-0 text-sm">
            {payment.statusMessage}
          </p>
        ) : null}
        {submitError ? (
          <p className="text-destructive m-0 text-sm">{submitError}</p>
        ) : null}
      </div>
    </Modal>
  );
}
