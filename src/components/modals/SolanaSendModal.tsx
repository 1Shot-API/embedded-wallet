import {
  EChainTechnology,
  OwsUserRejectedError,
  type SolanaAccountAddress,
  type SolanaChainId,
  type SolanaTransactionHash,
} from "@1shotapi/ows-types";
import { useEffect, useMemo, useState } from "react";
import { formatUnits, parseUnits } from "viem";

import type { ISolanaSendRequirements } from "../../lib/interfaces/utils/ISolanaSendRequirements";
import { ESolanaSendAmountIssue } from "../../lib/types/enum/ESolanaSendAmountIssue";
import {
  makeSolanaLamports,
  type SolanaLamports,
} from "../../lib/types/primitives/SolanaLamports";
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

export interface ISolanaSendModalProps {
  chainId: SolanaChainId;
  fromAddress: SolanaAccountAddress;
  balanceLamports: SolanaLamports | null;
  onClose: () => void;
  onSuccess: (signature: SolanaTransactionHash) => void;
}

const SOL_DECIMALS = 9;
/** Wait for typing to pause before pricing the transaction with the relayer. */
const QUOTE_DEBOUNCE_MS = 400;

interface IAmountValidationCopy {
  invalidAmountError: string;
  insufficientBalanceError: string;
  sendRecipientRentError: string;
  sendSenderRentError: string;
}

/** Requirements loaded for one recipient; ignored once the recipient changes. */
interface ILoadedRequirements {
  recipient: SolanaAccountAddress;
  requirements: ISolanaSendRequirements | null;
  failed: boolean;
}

function parseLamports(raw: string): SolanaLamports | null {
  try {
    const parsed = parseUnits(raw.trim(), SOL_DECIMALS);
    return parsed > 0n ? makeSolanaLamports(parsed) : null;
  } catch {
    return null;
  }
}

/**
 * `feeLamports` stands in for the requirements' fee until a recipient is
 * chosen and they are loaded.
 */
function amountValidationError(
  raw: string,
  balance: SolanaLamports | null,
  requirements: ISolanaSendRequirements | null,
  feeLamports: SolanaLamports,
  copy: IAmountValidationCopy,
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let parsed: bigint;
  try {
    parsed = parseUnits(trimmed, SOL_DECIMALS);
  } catch {
    return copy.invalidAmountError;
  }
  if (parsed <= 0n) return copy.invalidAmountError;
  if (balance === null) return null;
  if (requirements === null) {
    return parsed + feeLamports > balance
      ? copy.insufficientBalanceError
      : null;
  }
  const minimum = formatUnits(
    requirements.rentExemptMinimumLamports,
    SOL_DECIMALS,
  );
  switch (requirements.check(balance, makeSolanaLamports(parsed))) {
    case ESolanaSendAmountIssue.InsufficientBalance:
      return copy.insufficientBalanceError;
    case ESolanaSendAmountIssue.RecipientBelowRentMinimum:
      return copy.sendRecipientRentError.replaceAll("{minimum}", minimum);
    case ESolanaSendAmountIssue.SenderBelowRentMinimum:
      return copy.sendSenderRentError.replaceAll("{minimum}", minimum);
    case null:
      return null;
  }
}

/**
 * Native SOL send form. CTA stays disabled until recipient + amount are valid
 * and the network fee is settled: paid in SOL, or to the 1Shot Relayer in a
 * token (then the wallet spends no SOL on the fee).
 */
export function SolanaSendModal({
  chainId,
  fromAddress,
  balanceLamports,
  onClose,
  onSuccess,
}: ISolanaSendModalProps) {
  const { style } = useStyle();
  const transfer = style.copy.transferTokens;
  const solanaCopy = style.copy.solana;
  const { signingMessage, waitingMessage } = style.copy.relayerSubmit;
  const { addressUtils, solanaService, solanaRelayService, resolveChain } =
    useWallet();
  const payment = useSolanaFeePayment(chainId, fromAddress);
  const sponsored = payment.option !== null;

  const [amount, setAmount] = useState("");
  const [recipientText, setRecipientText] = useState("");
  const [recipient, setRecipient] = useState<AddressInputValue>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentSignature, setSentSignature] =
    useState<SolanaTransactionHash | null>(null);

  const [loaded, setLoaded] = useState<ILoadedRequirements | null>(null);

  const recipientAddress =
    recipient && typeof recipient === "string"
      ? (recipient as SolanaAccountAddress)
      : null;

  useEffect(() => {
    if (recipientAddress === null) return;
    let cancelled = false;
    void solanaService
      .getSendRequirements(chainId, fromAddress, recipientAddress)
      .then((requirements) => {
        if (!cancelled) {
          setLoaded({
            recipient: recipientAddress,
            requirements,
            failed: false,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoaded({
            recipient: recipientAddress,
            requirements: null,
            failed: true,
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [chainId, fromAddress, recipientAddress, solanaService]);

  const current =
    loaded !== null && loaded.recipient === recipientAddress ? loaded : null;
  const requirementsFailed = current?.failed ?? false;
  const nativeRequirements = current?.requirements ?? null;
  const nativeFeeLamports =
    nativeRequirements?.feeLamports ??
    solanaService.estimateTransferFeeLamports();
  // Paying the relayer in a token leaves the SOL fee at zero.
  const requirements = useMemo(
    () =>
      sponsored && nativeRequirements !== null
        ? nativeRequirements.sponsored()
        : nativeRequirements,
    [nativeRequirements, sponsored],
  );
  const feeLamports = sponsored ? makeSolanaLamports(0n) : nativeFeeLamports;

  const amountError = useMemo(
    () =>
      amountValidationError(
        amount,
        balanceLamports,
        requirements,
        feeLamports,
        {
          invalidAmountError: transfer.invalidAmountError,
          insufficientBalanceError: transfer.insufficientBalanceError,
          sendRecipientRentError: solanaCopy.sendRecipientRentError,
          sendSenderRentError: solanaCopy.sendSenderRentError,
        },
      ),
    [amount, balanceLamports, feeLamports, requirements, solanaCopy, transfer],
  );

  const maxLamports =
    balanceLamports !== null && balanceLamports > feeLamports
      ? balanceLamports - feeLamports
      : null;

  const amountLamports = useMemo(() => parseLamports(amount), [amount]);
  const quotedAmountLamports = useDebouncedValue(
    amountLamports,
    QUOTE_DEBOUNCE_MS,
  );
  // While typing, the relayer keeps pricing the last settled amount.
  const amountSettled = quotedAmountLamports === amountLamports;

  // The transaction as the relayer would sponsor it; priced by the picker.
  const relayWork = useMemo(() => {
    if (
      !sponsored ||
      recipientAddress === null ||
      quotedAmountLamports === null ||
      amountError
    ) {
      return null;
    }
    return solanaRelayService.workFromInstructions(
      chainId,
      fromAddress,
      solanaService.buildSendInstructions({
        chainId,
        from: fromAddress,
        to: recipientAddress,
        amountLamports: quotedAmountLamports,
      }),
    );
  }, [
    amountError,
    chainId,
    fromAddress,
    quotedAmountLamports,
    recipientAddress,
    solanaRelayService,
    solanaService,
    sponsored,
  ]);

  const canSubmit =
    !busy &&
    recipientAddress !== null &&
    requirements !== null &&
    amountLamports !== null &&
    !amountError &&
    (!sponsored || amountSettled) &&
    payment.isReady(relayWork);

  const balanceLabel =
    balanceLamports === null
      ? null
      : `${formatUnits(balanceLamports, SOL_DECIMALS)} ${solanaCopy.assetSymbol}`;

  const handleSend = async () => {
    if (recipientAddress === null || amountLamports === null) return;
    setBusy(true);
    setSubmitError(null);
    try {
      const signature = await payment.send(relayWork, async (hook) => {
        const result = await solanaService.send(
          {
            chainId,
            from: fromAddress,
            to: recipientAddress,
            amountLamports,
          },
          hook,
        );
        return result.signature;
      });
      setSentSignature(signature);
      onSuccess(signature);
    } catch (err: unknown) {
      // Declining a raised fee returns to the form without an error.
      if (!(err instanceof OwsUserRejectedError)) {
        setSubmitError(
          err instanceof Error ? err.message : transfer.sendFailedError,
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const awaitingFinalFee = payment.phase === "finalFee";
  const chainLabel = resolveChain(chainId)?.label ?? solanaCopy.assetName;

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
      <Modal title={transfer.title}>
        <TransactionInFlight
          status={
            payment.phase === "submitting" ? waitingMessage : signingMessage
          }
          entries={[
            {
              amount: amount.trim(),
              symbol: solanaCopy.assetSymbol,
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
      title={transfer.title}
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
      {balanceLabel ? (
        <p className="text-muted-foreground m-0 mt-2 text-sm">{balanceLabel}</p>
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
          symbol={solanaCopy.assetSymbol}
          disabled={busy}
          error={amountError}
          maxLabel={solanaCopy.sendMaxLabel}
          onMax={
            maxLamports === null
              ? undefined
              : () => {
                  setAmount(formatUnits(maxLamports, SOL_DECIMALS));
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
        <SolanaPaymentFeePicker
          payment={payment}
          work={relayWork}
          nativeFeeLamports={nativeFeeLamports}
        />
        {payment.statusMessage ? (
          <p className="text-muted-foreground m-0 text-sm">
            {payment.statusMessage}
          </p>
        ) : null}
        {requirementsFailed ? (
          <p className="text-destructive m-0 text-sm">
            {solanaCopy.sendRequirementsLoadError}
          </p>
        ) : null}
        {submitError ? (
          <p className="text-destructive m-0 text-sm">{submitError}</p>
        ) : null}
      </div>
    </Modal>
  );
}
