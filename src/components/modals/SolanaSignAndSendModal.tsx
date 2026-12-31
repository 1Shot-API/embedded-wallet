import {
  OwsUserRejectedError,
  type SolanaAccountAddress,
  type SolanaChainId,
  type SolanaSignature,
  type SolanaTransactionHash,
} from "@1shotapi/ows-types";
import { useEffect, useRef, useState } from "react";
import { formatUnits } from "viem";

import type { ISolanaTxSummary } from "../../lib/implementations/utils/SolanaTxUtils";
import type { ISolanaRelayWork } from "../../lib/interfaces/business";
import type { ESolanaRelayBlocker } from "../../lib/types/enum/ESolanaRelayBlocker";
import type { SolanaLamports } from "../../lib/types/primitives/SolanaLamports";
import { isSignCeremonyDenied } from "../../lib/utils/isSignCeremonyDenied";
import { useStyle } from "../../style/StyleProvider";
import type { ESolanaTxConsentMode } from "../../wallet/modalTypes";
import { useWallet } from "../../wallet/WalletProvider";
import { CopyableText } from "../CopyableText";
import { Modal } from "../Modal";
import { RiskWarning } from "../RiskWarning";
import { SafeAssetImage } from "../SafeAssetImage";
import { SolanaPaymentFeePicker } from "../SolanaPaymentFeePicker";
import {
  TransactionInFlight,
  type ITransactionInFlightEntry,
} from "../TransactionInFlight";
import { useSolanaFeePayment } from "../useSolanaFeePayment";

import { FieldLabel } from "./FieldLabel";

const SOL_DECIMALS = 9;
/** Matches the consent decoder, which always labels these rows SOL. */
const SOL_SYMBOL = "SOL";

/** Pending-page rows for a sign-and-send consent sheet. */
function signAndSendInFlightEntries(
  summaries: readonly ISolanaTxSummary[],
  chainLabel: string,
  subjectLabel: string,
): ITransactionInFlightEntry[] {
  const entries: ITransactionInFlightEntry[] = [];
  for (const summary of summaries) {
    const hasTransfer = summary.instructions.some(
      (instruction) =>
        instruction.kind === "transferSol" && instruction.lamports != null,
    );
    if (!hasTransfer) {
      const labels = summary.instructions
        .map((instruction) => instruction.label)
        .filter((label) => label.length > 0);
      entries.push({
        chainLabel,
        ...(labels.length > 0
          ? { subject: labels.join(", "), subjectLabel }
          : {}),
      });
      continue;
    }
    for (const instruction of summary.instructions) {
      if (instruction.kind === "transferSol" && instruction.lamports != null) {
        entries.push({
          amount: formatUnits(instruction.lamports, SOL_DECIMALS),
          symbol: SOL_SYMBOL,
          chainLabel,
          ...(instruction.destination
            ? { recipient: String(instruction.destination) }
            : {}),
        });
      } else {
        entries.push({
          chainLabel,
          subject: instruction.label,
          subjectLabel,
        });
      }
    }
  }
  return entries;
}

/**
 * Host/Standard `solana:signTransaction` / `solana:signAndSendTransaction`
 * consent — instruction summary, optional sim/nonce warnings, then ceremony.
 *
 * Sign-and-send also settles the network fee: paid in SOL (the host's message
 * is signed and submitted as it is), or to the 1Shot Relayer in a token (the
 * wallet rebuilds the message with the relayer as fee payer and appends the
 * payment).
 */
export function SolanaSignAndSendModal({
  mode,
  chainId,
  address,
  summaries,
  messageBytesList,
  warnings,
  simulationWarning,
  nativeFeeLamports,
  relayWork,
  relayBlocker,
  submit,
  onResolve,
  onReject,
}: {
  mode: ESolanaTxConsentMode;
  chainId: SolanaChainId;
  address: SolanaAccountAddress;
  summaries: readonly ISolanaTxSummary[];
  messageBytesList: readonly Uint8Array[];
  warnings: readonly string[];
  simulationWarning: string | null;
  nativeFeeLamports: SolanaLamports | null;
  relayWork: ISolanaRelayWork | null;
  relayBlocker: ESolanaRelayBlocker | null;
  submit?: (
    messageBytes: Uint8Array,
    signatureBytes: Uint8Array,
  ) => Promise<SolanaTransactionHash>;
  onResolve: (value: SolanaSignature[] | SolanaTransactionHash) => void;
  onReject: (error: unknown) => void;
}) {
  const { getSigner, resolveChain, configProvider } = useWallet();
  const { style } = useStyle();
  const { solanaSignAndSend, account: accountCopy, relayerSubmit } = style.copy;
  const [phase, setPhase] = useState<"confirm" | "signing" | "submitting">(
    "confirm",
  );
  const [hostDomain, setHostDomain] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const signGenerationRef = useRef(0);

  const isSend = mode === "signAndSend";
  const payment = useSolanaFeePayment(
    chainId,
    address,
    isSend && relayWork !== null,
  );
  /** The relayer token paying the fee; null when the fee is paid in SOL. */
  const sponsor = isSend ? payment.option : null;
  const sponsorFeeAtoms = payment.finalFeeAtoms ?? payment.feeAtoms;
  const awaitingFinalFee = payment.phase === "finalFee";

  useEffect(() => {
    void configProvider.getConfig().then((config) => {
      setHostDomain(String(config.hostDomain));
    });
  }, [configProvider]);

  const chain = resolveChain(chainId);
  const networkDisplay = chain?.label ?? String(chainId);
  const title = isSend
    ? solanaSignAndSend.titleSignAndSend
    : solanaSignAndSend.titleSign;
  const bodyTemplate = isSend
    ? solanaSignAndSend.bodySignAndSend
    : solanaSignAndSend.bodySign;
  const body = bodyTemplate.replaceAll(
    "{domain}",
    hostDomain.trim() || "This site",
  );
  const primaryLabel = isSend
    ? solanaSignAndSend.signAndSendLabel
    : solanaSignAndSend.signLabel;

  const cancel = () => {
    signGenerationRef.current += 1;
    onReject(new OwsUserRejectedError("User rejected the signing request"));
  };

  const signHostMessages = async () => {
    const signer = getSigner();
    if (!signer) {
      throw new Error("Signer not ready");
    }
    return signer.solana.signTransaction(
      messageBytesList.map((messageBytes) => ({ messageBytes })),
    );
  };

  /** Fee paid in SOL: the host's message, signed and submitted as it is. */
  const sendHostMessage = async (): Promise<SolanaTransactionHash> => {
    if (!submit) {
      throw new Error("Missing submit handler for signAndSend");
    }
    const [first] = await signHostMessages();
    const messageBytes = messageBytesList[0];
    if (!first || !messageBytes) {
      throw new Error("Missing signed transaction");
    }
    setPhase("submitting");
    return submit(messageBytes, first.signatureBytes);
  };

  const startSign = () => {
    const generation = ++signGenerationRef.current;
    setSubmitError(null);
    setPhase("signing");
    void (async () => {
      // The host is answered once the transaction id is known; it tracks
      // confirmation itself.
      const result = isSend
        ? await payment.send(relayWork, sendHostMessage, false)
        : (await signHostMessages()).map((entry) => entry.signature);
      if (signGenerationRef.current !== generation) return;
      onResolve(result);
    })().catch((error: unknown) => {
      if (signGenerationRef.current !== generation) return;
      // Passkey prompt dismissed, or a raised relayer fee declined: back to
      // the request, which the user can still confirm or reject.
      if (
        isSignCeremonyDenied(error) ||
        (isSend && error instanceof OwsUserRejectedError)
      ) {
        setPhase("confirm");
        return;
      }
      if (isSend) {
        setSubmitError(
          error instanceof Error ? error.message : "Transaction submit failed",
        );
        setPhase("confirm");
        return;
      }
      onReject(error);
    });
  };

  // The simulation ran on the host's message, where the user pays the fee
  // in SOL. A sponsored transaction is checked by the relayer's own quote.
  const shownWarnings =
    simulationWarning !== null && sponsor === null
      ? [...warnings, simulationWarning]
      : warnings;

  const status =
    phase === "confirm"
      ? null
      : sponsor
        ? payment.statusMessage
        : phase === "signing"
          ? solanaSignAndSend.signingHint
          : solanaSignAndSend.submittingHint;

  const sendInFlight =
    isSend &&
    !awaitingFinalFee &&
    (phase === "signing" ||
      phase === "submitting" ||
      payment.phase === "signing" ||
      payment.phase === "submitting");
  const inFlightStatus =
    phase === "submitting" || payment.phase === "submitting"
      ? sponsor
        ? relayerSubmit.waitingMessage
        : solanaSignAndSend.submittingHint
      : relayerSubmit.signingMessage;

  return (
    <Modal
      title={title}
      onBackdropDismiss={phase === "confirm" ? cancel : undefined}
      actions={
        awaitingFinalFee
          ? [
              {
                label: solanaSignAndSend.rejectLabel,
                variant: "secondary",
                onClick: payment.rejectFinalFee,
              },
              {
                label: primaryLabel,
                variant: "primary",
                onClick: payment.confirmFinalFee,
              },
            ]
          : phase === "confirm"
            ? [
                {
                  label: solanaSignAndSend.rejectLabel,
                  variant: "secondary",
                  onClick: cancel,
                },
                {
                  label: primaryLabel,
                  variant: "primary",
                  autoFocus: true,
                  disabled: isSend && !payment.isReady(relayWork),
                  onClick: startSign,
                },
              ]
            : undefined
      }
    >
      {sendInFlight ? (
        <TransactionInFlight
          status={inFlightStatus}
          entries={signAndSendInFlightEntries(
            summaries,
            networkDisplay,
            solanaSignAndSend.instructionsLabel,
          )}
        />
      ) : (
        <>
          <div className="text-foreground flex flex-col gap-4">
            <p className="text-muted-foreground m-0 text-sm leading-relaxed text-pretty">
              {body}
            </p>

            <div
              className={`flex items-center gap-3 ${hostDomain.trim() ? "justify-between" : "justify-start"}`}
            >
              <div className="flex shrink-0 items-center gap-2">
                {chain?.logoUrl ? (
                  <SafeAssetImage
                    src={chain.logoUrl}
                    alt=""
                    className="size-12 rounded-full object-cover"
                  />
                ) : null}
                <span
                  className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide"
                  title={solanaSignAndSend.networkLabel}
                >
                  {networkDisplay}
                </span>
              </div>
              {hostDomain.trim() ? (
                <span
                  className="border-border text-foreground min-w-0 max-w-[55%] truncate rounded-full border px-2.5 py-1 text-sm font-medium"
                  title={hostDomain}
                >
                  {hostDomain}
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <FieldLabel>{solanaSignAndSend.accountLabel}</FieldLabel>
              <CopyableText
                text={String(address)}
                truncate
                copyLabel={accountCopy.copyAddressLabel}
                copiedLabel={accountCopy.addressCopiedLabel}
                copyFailedLabel={accountCopy.addressCopyFailedLabel}
              />
            </div>

            {summaries.map((summary, index) => (
              // Fixed-order list from the request: position is identity, duplicates are valid.
              // react-doctor-disable-next-line react-doctor/no-array-index-as-key
              <div key={index} className="flex flex-col gap-2">
                {summaries.length > 1 ? (
                  <p className="text-muted-foreground m-0 text-xs font-medium">
                    Transaction {index + 1} of {summaries.length}
                  </p>
                ) : null}
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>
                    {sponsor
                      ? solanaSignAndSend.relayerFeePayerLabel
                      : solanaSignAndSend.feePayerLabel}
                  </FieldLabel>
                  <CopyableText
                    text={String(sponsor ? sponsor.feePayer : summary.feePayer)}
                    truncate
                    copyLabel={accountCopy.copyAddressLabel}
                    copiedLabel={accountCopy.addressCopiedLabel}
                    copyFailedLabel={accountCopy.addressCopyFailedLabel}
                  />
                </div>
                <div>
                  <FieldLabel>{solanaSignAndSend.instructionsLabel}</FieldLabel>
                  <ul className="border-border m-0 list-none rounded-lg border p-3 pl-3">
                    {summary.instructions.map((ix, ixIndex) => (
                      <li
                        key={ixIndex}
                        className="text-foreground border-border border-b py-1.5 text-sm last:border-b-0"
                      >
                        {ix.label}
                      </li>
                    ))}
                    {sponsor && sponsorFeeAtoms !== null ? (
                      <li className="text-foreground border-border border-b py-1.5 text-sm last:border-b-0">
                        {solanaSignAndSend.relayerFeeInstruction
                          .replaceAll(
                            "{fee}",
                            formatUnits(
                              sponsorFeeAtoms,
                              sponsor.token.decimals,
                            ),
                          )
                          .replaceAll("{symbol}", sponsor.token.symbol)}
                      </li>
                    ) : null}
                  </ul>
                </div>
              </div>
            ))}

            {isSend ? (
              <SolanaPaymentFeePicker
                payment={payment}
                work={relayWork}
                nativeFeeLamports={nativeFeeLamports}
                blocker={relayBlocker}
              />
            ) : null}

            {shownWarnings.length > 0 ? (
              <RiskWarning>
                {shownWarnings.map((warning) => (
                  <p key={warning} className="m-0">
                    {warning}
                  </p>
                ))}
              </RiskWarning>
            ) : null}

            {submitError ? (
              <p className="text-destructive m-0 text-sm leading-relaxed">
                {submitError}
              </p>
            ) : null}
          </div>

          {status ? (
            <p className="text-muted-foreground mt-4 m-0 text-[0.9rem]">
              {status}
            </p>
          ) : null}
        </>
      )}
    </Modal>
  );
}
