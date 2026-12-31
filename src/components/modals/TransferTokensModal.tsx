import {
  EChainTechnology,
  HexString,
  type EVMAccountAddress,
  type EVMChainId,
  type EVMContractAddress,
  type EVMTransactionHash,
} from "@1shotapi/ows-types";
import { useCallback, useMemo, useState } from "react";
import { encodeFunctionData, erc20Abi, parseUnits, type Hex } from "viem";

import type {
  IPaymentQuote,
  ITransactionWork,
} from "../../lib/interfaces/business";
import type { TrackedAsset } from "../../lib/types/domain";
import { EAssetType } from "../../lib/types/enum/EAssetType";
import { useStyle } from "../../style/StyleProvider";
import { chainTechnologyFor } from "../../wallet/activeAddress";
import { useWalletSessionStore } from "../../wallet/sessionStore";
import { useLiveTrackedBalance } from "../../wallet/useLiveTrackedBalance";
import { useWallet } from "../../wallet/WalletProvider";
import { AddressInput, type AddressInputValue } from "../AddressInput";
import { Modal } from "../Modal";
import { PaymentFeePicker } from "../PaymentFeePicker";
import { TokenAmountInput } from "../TokenAmountInput";
import { TransactionInFlight } from "../TransactionInFlight";

import { SentTransactionModal } from "./SentTransactionModal";

export interface ITransferTokensModalProps {
  asset: TrackedAsset;
  onClose: () => void;
  onSuccess: (hash: EVMTransactionHash) => void;
}

function amountValidationError(
  raw: string,
  decimals: number,
  balance: bigint | null,
  copy: {
    invalidAmountError: string;
    insufficientBalanceError: string;
  },
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  let parsed: bigint;
  try {
    parsed = parseUnits(trimmed, decimals);
  } catch {
    return copy.invalidAmountError;
  }
  if (parsed <= 0n) {
    return copy.invalidAmountError;
  }
  if (balance !== null && parsed > balance) {
    return copy.insufficientBalanceError;
  }
  return null;
}

/**
 * User-initiated ERC-20 send. Collects recipient/amount, then submits via the
 * TransactionService (relayer 7710 or raw RPC) — not through host EIP-1193 consent.
 */
export function TransferTokensModal({
  asset,
  onClose,
  onSuccess,
}: ITransferTokensModalProps) {
  const { style } = useStyle();
  const copy = style.copy.transferTokens;
  const { signingMessage, waitingMessage } = style.copy.relayerSubmit;
  const {
    switchChain,
    sendTransaction,
    recordSentActivity,
    addressUtils,
    resolveChain,
  } = useWallet();
  const [amount, setAmount] = useState("");
  const [recipientText, setRecipientText] = useState("");
  const [recipient, setRecipient] = useState<AddressInputValue>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [awaitingChain, setAwaitingChain] = useState(false);
  const [sentHash, setSentHash] = useState<EVMTransactionHash | null>(null);
  const [quote, setQuote] = useState<IPaymentQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const evmAddress = useWalletSessionStore((state) => state.evmAddress);
  const chainMeta = resolveChain(asset.chainId);
  const useRelayer = chainMeta?.useRelayer === true;

  // AssetDetails / list pass a snapshot; BalanceDisplay is live via events.
  // Validate against the same live balance or Send always hits insufficient.
  const { balance, decimals } = useLiveTrackedBalance(
    asset.id,
    asset.balance,
    asset.decimals,
  );

  const technology = useMemo(
    () => chainTechnologyFor(asset.chainId),
    [asset.chainId],
  );

  const amountError = useMemo(
    () => amountValidationError(amount, decimals, balance, copy),
    [amount, balance, decimals, copy],
  );

  const relayerWork = useMemo((): ITransactionWork | null => {
    if (
      !useRelayer ||
      asset.type !== EAssetType.Erc20 ||
      !recipient ||
      !amount.trim() ||
      amountError
    ) {
      return null;
    }
    let parsed: bigint;
    try {
      parsed = parseUnits(amount.trim(), decimals);
    } catch {
      return null;
    }
    if (parsed <= 0n) {
      return null;
    }
    return {
      to: asset.address as EVMContractAddress,
      data: HexString(
        encodeFunctionData({
          abi: erc20Abi,
          functionName: "transfer",
          args: [recipient as EVMAccountAddress, parsed],
        }) as Hex,
      ),
      value: 0n,
    };
  }, [
    amount,
    amountError,
    asset.address,
    asset.type,
    decimals,
    recipient,
    useRelayer,
  ]);

  const onQuoteChange = useCallback(
    (next: IPaymentQuote | null, error: string | null) => {
      setQuote(next);
      setQuoteError(error);
    },
    [],
  );

  // Drop stale quotes whenever ExactCalldata work changes (or becomes incomplete).
  // Adjusted during render rather than in an effect, so no frame renders the stale quote.
  const [quotedWork, setQuotedWork] = useState(relayerWork);
  if (quotedWork !== relayerWork) {
    setQuotedWork(relayerWork);
    setQuote(null);
    setQuoteError(null);
  }

  const canSubmit = useMemo(() => {
    if (busy || asset.type !== EAssetType.Erc20) {
      return false;
    }
    if (technology !== EChainTechnology.Evm || !recipient) {
      return false;
    }
    if (!amount.trim() || amountError) {
      return false;
    }
    if (useRelayer && (!quote || quoteError)) {
      return false;
    }
    return true;
  }, [
    amount,
    amountError,
    asset.type,
    busy,
    quote,
    quoteError,
    recipient,
    technology,
    useRelayer,
  ]);

  const onValidated = useCallback((address: AddressInputValue) => {
    setRecipient(address);
  }, []);

  const onAmountChange = useCallback((next: string) => {
    setAmount(next);
    setSubmitError(null);
  }, []);

  async function handleSend(): Promise<void> {
    setSubmitError(null);
    setAwaitingChain(false);

    if (!canSubmit || !recipient || !evmAddress) {
      return;
    }

    let parsed: bigint;
    try {
      parsed = parseUnits(amount.trim(), decimals);
    } catch {
      return;
    }
    if (balance !== null && parsed > balance) {
      setSubmitError(copy.insufficientBalanceError);
      return;
    }

    setBusy(true);
    try {
      await switchChain(asset.chainId as EVMChainId);

      const data = HexString(
        encodeFunctionData({
          abi: erc20Abi,
          functionName: "transfer",
          args: [recipient as EVMAccountAddress, parsed],
        }) as Hex,
      );
      const hash = await sendTransaction(
        asset.chainId as EVMChainId,
        asset.address as EVMContractAddress,
        data,
        undefined,
        useRelayer && quote
          ? {
              paymentToken: quote.selectedToken,
              feeAtoms: quote.feeAtoms,
              paymentChainId: quote.paymentChainId,
            }
          : undefined,
        () => setAwaitingChain(true),
      );
      await recordSentActivity({
        chainId: asset.chainId as EVMChainId,
        tokenAddress: asset.address as EVMContractAddress,
        owner: evmAddress,
        to: recipient as EVMAccountAddress,
        amount: parsed,
        decimals,
        hash,
      });
      onSuccess(hash);
      setSentHash(hash);
    } catch (error: unknown) {
      console.error("[oneshot-wallet] transfer failed", error);
      setSubmitError(
        error instanceof Error ? error.message : copy.sendFailedError,
      );
    } finally {
      setBusy(false);
      setAwaitingChain(false);
    }
  }

  if (sentHash) {
    return (
      <SentTransactionModal
        chainId={asset.chainId}
        transactionHash={sentHash}
        onClose={onClose}
      />
    );
  }

  if (busy) {
    return (
      <Modal title={copy.title}>
        <TransactionInFlight
          status={awaitingChain ? waitingMessage : signingMessage}
          entries={[
            {
              amount: amount.trim(),
              symbol: asset.symbol,
              chainLabel: chainMeta?.label,
              recipient: recipient ?? recipientText,
              recipientLabel: copy.recipientLabel,
            },
          ]}
        />
      </Modal>
    );
  }

  return (
    <Modal
      title={copy.title}
      onBackdropDismiss={busy ? undefined : onClose}
      actions={[
        {
          label: copy.cancelLabel,
          variant: "secondary",
          disabled: busy,
          onClick: onClose,
        },
        {
          label: copy.sendLabel,
          variant: "primary",
          autoFocus: true,
          disabled: !canSubmit,
          onClick: () => void handleSend(),
        },
      ]}
    >
      <p className="text-muted-foreground m-0">{copy.body}</p>
      <div className="mt-4 flex flex-col gap-4">
        <TokenAmountInput
          label={copy.amountLabel}
          placeholder={copy.amountPlaceholder}
          symbol={asset.symbol}
          value={amount}
          onChange={onAmountChange}
          error={amountError}
          disabled={busy}
        />
        <AddressInput
          technology={technology}
          chainId={asset.chainId}
          addressUtils={addressUtils}
          value={recipientText}
          onChange={setRecipientText}
          onValidated={onValidated}
          label={copy.recipientLabel}
          placeholder={copy.recipientPlaceholder}
          scanQrLabel={copy.scanQrLabel}
          invalidAddressError={copy.invalidAddressError}
          disabled={busy}
        />
        {useRelayer && evmAddress && relayerWork ? (
          <PaymentFeePicker
            chainId={asset.chainId as EVMChainId}
            ownerAddress={evmAddress}
            work={relayerWork}
            quote={quote}
            error={quoteError}
            loading={false}
            paused={busy}
            onQuoteChange={onQuoteChange}
          />
        ) : null}
        {submitError ? (
          <p className="text-destructive text-xs" role="alert">
            {submitError}
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
