import {
  EChainTechnology,
  type SolanaAccountAddress,
  type SolanaChainId,
  type SolanaTransactionHash,
} from "@1shotapi/ows-types";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import { TokenAmountInput } from "../TokenAmountInput";

import { SentTransactionModal } from "./SentTransactionModal";

export interface ISolanaSendModalProps {
  chainId: SolanaChainId;
  fromAddress: SolanaAccountAddress;
  balanceLamports: SolanaLamports | null;
  onClose: () => void;
  onSuccess: (signature: SolanaTransactionHash) => void;
}

const SOL_DECIMALS = 9;
/**
 * Match {@link SolanaService} estimated fee. Used for the fee line, Max, and
 * balance checks before a recipient is chosen (requirements not loaded yet).
 */
const ESTIMATED_FEE_LAMPORTS = 5_000n;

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

function amountValidationError(
  raw: string,
  balance: SolanaLamports | null,
  requirements: ISolanaSendRequirements | null,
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
    return parsed + ESTIMATED_FEE_LAMPORTS > balance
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
 * Native SOL send form. CTA stays disabled until recipient + amount are valid.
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
  const nativeSend = style.copy.sendNativeToken;
  const solanaCopy = style.copy.solana;
  const { addressUtils, solanaService, resolveChain } = useWallet();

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
      .getSendRequirements(chainId, recipientAddress)
      .then((requirements) => {
        if (!cancelled) {
          setLoaded({ recipient: recipientAddress, requirements, failed: false });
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
  }, [chainId, recipientAddress, solanaService]);

  const current =
    loaded !== null && loaded.recipient === recipientAddress ? loaded : null;
  const requirements = current?.requirements ?? null;
  const requirementsFailed = current?.failed ?? false;

  const amountError = useMemo(
    () =>
      amountValidationError(amount, balanceLamports, requirements, {
        invalidAmountError: transfer.invalidAmountError,
        insufficientBalanceError: transfer.insufficientBalanceError,
        sendRecipientRentError: solanaCopy.sendRecipientRentError,
        sendSenderRentError: solanaCopy.sendSenderRentError,
      }),
    [amount, balanceLamports, requirements, solanaCopy, transfer],
  );

  const maxLamports =
    balanceLamports !== null && balanceLamports > ESTIMATED_FEE_LAMPORTS
      ? balanceLamports - ESTIMATED_FEE_LAMPORTS
      : null;

  const canSubmit = useMemo(() => {
    if (busy) return false;
    if (!recipientAddress || requirements === null) return false;
    if (!amount.trim() || amountError) return false;
    return true;
  }, [amount, amountError, busy, recipientAddress, requirements]);

  const balanceLabel =
    balanceLamports === null
      ? null
      : `${formatUnits(balanceLamports, SOL_DECIMALS)} ${solanaCopy.assetSymbol}`;

  const feeLabel = `${formatUnits(ESTIMATED_FEE_LAMPORTS, SOL_DECIMALS)} ${solanaCopy.assetSymbol}`;

  const handleSend = useCallback(async () => {
    if (!recipient || typeof recipient !== "string") return;
    setBusy(true);
    setSubmitError(null);
    try {
      const amountLamports = makeSolanaLamports(
        parseUnits(amount.trim(), SOL_DECIMALS),
      );
      const result = await solanaService.send({
        chainId,
        from: fromAddress,
        to: recipient as SolanaAccountAddress,
        amountLamports,
      });
      setSentSignature(result.signature);
      onSuccess(result.signature);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : transfer.sendFailedError,
      );
    } finally {
      setBusy(false);
    }
  }, [
    amount,
    chainId,
    fromAddress,
    onSuccess,
    recipient,
    solanaService,
    transfer.sendFailedError,
  ]);

  if (sentSignature) {
    return (
      <SentTransactionModal
        chainId={chainId}
        transactionHash={sentSignature}
        onClose={onClose}
      />
    );
  }

  const chainLabel = resolveChain(chainId)?.label ?? solanaCopy.assetName;

  return (
    <Modal
      title={transfer.title}
      onBackdropDismiss={busy ? undefined : onClose}
      actions={[
        {
          label: transfer.cancelLabel,
          variant: "secondary",
          disabled: busy,
          onClick: onClose,
        },
        {
          label: transfer.sendLabel,
          variant: "primary",
          disabled: !canSubmit || busy,
          onClick: () => {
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
        <p className="text-muted-foreground m-0 text-xs">
          {nativeSend.feeLabel}: ~{feeLabel}
        </p>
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
