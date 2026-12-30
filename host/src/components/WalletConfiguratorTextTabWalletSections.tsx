import { BodyField, TextField } from "./configuratorFields";
import type { IWalletConfiguratorTextTabSectionProps } from "./walletConfiguratorTextTabTypes";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function WalletConfiguratorTextTabWalletSections({
  form,
  patch,
}: IWalletConfiguratorTextTabSectionProps) {
  return (
    <>
      <AccordionItem value="balances">
        <AccordionTrigger>Balances / Receive</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="bal-tab-label"
            label="Tab label"
            value={form.balTabLabel}
            onChange={(value) => patch("balTabLabel", value)}
          />
          <TextField
            id="bal-refresh"
            label="Refresh"
            value={form.balRefresh}
            onChange={(value) => patch("balRefresh", value)}
          />
          <TextField
            id="receive-label"
            label="Receive button"
            value={form.receiveLabel}
            onChange={(value) => patch("receiveLabel", value)}
          />
          <TextField
            id="receive-title"
            label="Receive title"
            value={form.receiveTitle}
            onChange={(value) => patch("receiveTitle", value)}
          />
          <BodyField
            id="receive-body"
            label="Receive body ({chainLabel})"
            value={form.receiveBody}
            onChange={(value) => patch("receiveBody", value)}
          />
          <TextField
            id="receive-address-label"
            label="Address label"
            value={form.receiveAddressLabel}
            onChange={(value) => patch("receiveAddressLabel", value)}
          />
          <TextField
            id="receive-qr-alt"
            label="QR alt ({chainLabel})"
            value={form.receiveQrAlt}
            onChange={(value) => patch("receiveQrAlt", value)}
          />
          <TextField
            id="receive-copy"
            label="Copy"
            value={form.receiveCopyLabel}
            onChange={(value) => patch("receiveCopyLabel", value)}
          />
          <TextField
            id="receive-copied"
            label="Copied"
            value={form.receiveCopiedLabel}
            onChange={(value) => patch("receiveCopiedLabel", value)}
          />
          <TextField
            id="receive-copy-failed"
            label="Copy failed"
            value={form.receiveCopyFailedLabel}
            onChange={(value) => patch("receiveCopyFailedLabel", value)}
          />
          <TextField
            id="receive-close"
            label="Close"
            value={form.receiveCloseLabel}
            onChange={(value) => patch("receiveCloseLabel", value)}
          />
          <TextField
            id="send-label"
            label="Send button"
            value={form.sendLabel}
            onChange={(value) => patch("sendLabel", value)}
          />
          <TextField
            id="bridge-label"
            label="Bridge button"
            value={form.bridgeLabel}
            onChange={(value) => patch("bridgeLabel", value)}
          />
          <TextField
            id="balances-empty-count-label"
            label="Balances empty count label"
            value={form.balancesEmptyCountLabel}
            onChange={(value) => patch("balancesEmptyCountLabel", value)}
          />
          <TextField
            id="balances-count-label"
            label="Balances count label"
            value={form.balancesCountLabel}
            onChange={(value) => patch("balancesCountLabel", value)}
          />
          <TextField
            id="balances-add-label"
            label="Balances add label"
            value={form.balancesAddLabel}
            onChange={(value) => patch("balancesAddLabel", value)}
          />
          <TextField
            id="balances-loading-body"
            label="Balances loading body"
            value={form.balancesLoadingBody}
            onChange={(value) => patch("balancesLoadingBody", value)}
          />
          <BodyField
            id="balances-empty-body"
            label="Balances empty body"
            value={form.balancesEmptyBody}
            onChange={(value) => patch("balancesEmptyBody", value)}
          />
          <TextField
            id="balances-load-failed-error"
            label="Balances load failed error"
            value={form.balancesLoadFailedError}
            onChange={(value) => patch("balancesLoadFailedError", value)}
          />
          <TextField
            id="balances-refresh-failed-error"
            label="Balances refresh failed error"
            value={form.balancesRefreshFailedError}
            onChange={(value) => patch("balancesRefreshFailedError", value)}
          />
          <TextField
            id="balances-add-failed-error"
            label="Balances add failed error"
            value={form.balancesAddFailedError}
            onChange={(value) => patch("balancesAddFailedError", value)}
          />
          <TextField
            id="balances-invalid-address-error"
            label="Balances invalid address error"
            value={form.balancesInvalidAddressError}
            onChange={(value) => patch("balancesInvalidAddressError", value)}
          />
          <TextField
            id="balances-asset-column"
            label="Balances asset column"
            value={form.balancesAssetColumn}
            onChange={(value) => patch("balancesAssetColumn", value)}
          />
          <TextField
            id="balances-chain-column"
            label="Balances chain column"
            value={form.balancesChainColumn}
            onChange={(value) => patch("balancesChainColumn", value)}
          />
          <TextField
            id="balances-balance-column"
            label="Balances balance column"
            value={form.balancesBalanceColumn}
            onChange={(value) => patch("balancesBalanceColumn", value)}
          />
          <TextField
            id="balances-view-label"
            label="Balances view label"
            value={form.balancesViewLabel}
            onChange={(value) => patch("balancesViewLabel", value)}
          />
          <TextField
            id="balances-close-label"
            label="Balances close label"
            value={form.balancesCloseLabel}
            onChange={(value) => patch("balancesCloseLabel", value)}
          />
          <TextField
            id="balances-add-dialog-title"
            label="Balances add dialog title"
            value={form.balancesAddDialogTitle}
            onChange={(value) => patch("balancesAddDialogTitle", value)}
          />
          <BodyField
            id="balances-add-dialog-body"
            label="Balances add dialog body"
            value={form.balancesAddDialogBody}
            onChange={(value) => patch("balancesAddDialogBody", value)}
          />
          <TextField
            id="balances-address-label"
            label="Balances address label"
            value={form.balancesAddressLabel}
            onChange={(value) => patch("balancesAddressLabel", value)}
          />
          <TextField
            id="balances-address-placeholder"
            label="Balances address placeholder"
            value={form.balancesAddressPlaceholder}
            onChange={(value) => patch("balancesAddressPlaceholder", value)}
          />
          <TextField
            id="balances-add-dialog-cancel-label"
            label="Balances add dialog cancel label"
            value={form.balancesAddDialogCancelLabel}
            onChange={(value) => patch("balancesAddDialogCancelLabel", value)}
          />
          <TextField
            id="balances-add-dialog-submit-label"
            label="Balances add dialog submit label"
            value={form.balancesAddDialogSubmitLabel}
            onChange={(value) => patch("balancesAddDialogSubmitLabel", value)}
          />
          <TextField
            id="balances-add-confirm-title"
            label="Balances add confirm title"
            value={form.balancesAddConfirmTitle}
            onChange={(value) => patch("balancesAddConfirmTitle", value)}
          />
          <BodyField
            id="balances-add-confirm-body"
            label="Balances add confirm body"
            value={form.balancesAddConfirmBody}
            onChange={(value) => patch("balancesAddConfirmBody", value)}
          />
          <TextField
            id="balances-add-confirm-reject-label"
            label="Balances add confirm reject label"
            value={form.balancesAddConfirmRejectLabel}
            onChange={(value) => patch("balancesAddConfirmRejectLabel", value)}
          />
          <TextField
            id="balances-add-confirm-accept-label"
            label="Balances add confirm accept label"
            value={form.balancesAddConfirmAcceptLabel}
            onChange={(value) => patch("balancesAddConfirmAcceptLabel", value)}
          />
          <TextField
            id="balances-balance-unavailable"
            label="Balances balance unavailable"
            value={form.balancesBalanceUnavailable}
            onChange={(value) => patch("balancesBalanceUnavailable", value)}
          />
          <TextField
            id="balances-balance-non-erc20"
            label="Balances balance non ERC-20"
            value={form.balancesBalanceNonErc20}
            onChange={(value) => patch("balancesBalanceNonErc20", value)}
          />
          <TextField
            id="cctp-bridge-title"
            label="Bridge modal title"
            value={form.cctpBridgeTitle}
            onChange={(value) => patch("cctpBridgeTitle", value)}
          />
          <BodyField
            id="cctp-bridge-body"
            label="Bridge modal body"
            value={form.cctpBridgeBody}
            onChange={(value) => patch("cctpBridgeBody", value)}
          />
          <TextField
            id="cctp-bridge-confirm-title"
            label="Bridge confirm title"
            value={form.cctpBridgeConfirmTitle}
            onChange={(value) => patch("cctpBridgeConfirmTitle", value)}
          />
          <BodyField
            id="cctp-bridge-confirm-body"
            label="Bridge confirm body"
            value={form.cctpBridgeConfirmBody}
            onChange={(value) => patch("cctpBridgeConfirmBody", value)}
          />
          <TextField
            id="cctp-bridge-get-quote"
            label="Bridge get quote"
            value={form.cctpBridgeGetQuote}
            onChange={(value) => patch("cctpBridgeGetQuote", value)}
          />
          <TextField
            id="cctp-bridge-confirm"
            label="Bridge confirm"
            value={form.cctpBridgeConfirm}
            onChange={(value) => patch("cctpBridgeConfirm", value)}
          />
          <TextField
            id="cctp-bridge-cancel"
            label="Bridge cancel"
            value={form.cctpBridgeCancel}
            onChange={(value) => patch("cctpBridgeCancel", value)}
          />
          <TextField
            id="cctp-bridge-back"
            label="Bridge back"
            value={form.cctpBridgeBack}
            onChange={(value) => patch("cctpBridgeBack", value)}
          />
          <TextField
            id="cctp-bridge-sent-title"
            label="Bridge success title"
            value={form.cctpBridgeSentTitle}
            onChange={(value) => patch("cctpBridgeSentTitle", value)}
          />
          <TextField
            id="cctp-bridge-amount-label"
            label="Bridge amount label"
            value={form.cctpBridgeAmountLabel}
            onChange={(value) => patch("cctpBridgeAmountLabel", value)}
          />
          <TextField
            id="cctp-bridge-amount-placeholder"
            label="Bridge amount placeholder"
            value={form.cctpBridgeAmountPlaceholder}
            onChange={(value) => patch("cctpBridgeAmountPlaceholder", value)}
          />
          <TextField
            id="cctp-bridge-source-chain-label"
            label="Bridge source chain label"
            value={form.cctpBridgeSourceChainLabel}
            onChange={(value) => patch("cctpBridgeSourceChainLabel", value)}
          />
          <TextField
            id="cctp-bridge-destination-label"
            label="Bridge destination label"
            value={form.cctpBridgeDestinationLabel}
            onChange={(value) => patch("cctpBridgeDestinationLabel", value)}
          />
          <TextField
            id="cctp-bridge-destination-placeholder"
            label="Bridge destination placeholder"
            value={form.cctpBridgeDestinationPlaceholder}
            onChange={(value) =>
              patch("cctpBridgeDestinationPlaceholder", value)
            }
          />
          <TextField
            id="cctp-bridge-speed-label"
            label="Bridge speed label"
            value={form.cctpBridgeSpeedLabel}
            onChange={(value) => patch("cctpBridgeSpeedLabel", value)}
          />
          <TextField
            id="cctp-bridge-speed-fast-label"
            label="Bridge speed fast label"
            value={form.cctpBridgeSpeedFastLabel}
            onChange={(value) => patch("cctpBridgeSpeedFastLabel", value)}
          />
          <TextField
            id="cctp-bridge-speed-slow-label"
            label="Bridge speed slow label"
            value={form.cctpBridgeSpeedSlowLabel}
            onChange={(value) => patch("cctpBridgeSpeedSlowLabel", value)}
          />
          <TextField
            id="cctp-bridge-recipient-label"
            label="Bridge recipient label"
            value={form.cctpBridgeRecipientLabel}
            onChange={(value) => patch("cctpBridgeRecipientLabel", value)}
          />
          <TextField
            id="cctp-bridge-recipient-hint"
            label="Bridge recipient hint"
            value={form.cctpBridgeRecipientHint}
            onChange={(value) => patch("cctpBridgeRecipientHint", value)}
          />
          <TextField
            id="cctp-bridge-solana-recipient-placeholder"
            label="Bridge solana recipient placeholder"
            value={form.cctpBridgeSolanaRecipientPlaceholder}
            onChange={(value) =>
              patch("cctpBridgeSolanaRecipientPlaceholder", value)
            }
          />
          <BodyField
            id="cctp-bridge-solana-recipient-hint"
            label="Bridge solana recipient hint"
            value={form.cctpBridgeSolanaRecipientHint}
            onChange={(value) => patch("cctpBridgeSolanaRecipientHint", value)}
          />
          <TextField
            id="cctp-bridge-invalid-solana-recipient-error"
            label="Bridge invalid solana recipient error"
            value={form.cctpBridgeInvalidSolanaRecipientError}
            onChange={(value) =>
              patch("cctpBridgeInvalidSolanaRecipientError", value)
            }
          />
          <TextField
            id="cctp-bridge-retry-label"
            label="Bridge retry label"
            value={form.cctpBridgeRetryLabel}
            onChange={(value) => patch("cctpBridgeRetryLabel", value)}
          />
          <TextField
            id="cctp-bridge-transfer-amount-label"
            label="Bridge transfer amount label"
            value={form.cctpBridgeTransferAmountLabel}
            onChange={(value) => patch("cctpBridgeTransferAmountLabel", value)}
          />
          <TextField
            id="cctp-bridge-forward-fee-label"
            label="Bridge forward fee label"
            value={form.cctpBridgeForwardFeeLabel}
            onChange={(value) => patch("cctpBridgeForwardFeeLabel", value)}
          />
          <TextField
            id="cctp-bridge-protocol-fee-label"
            label="Bridge protocol fee label"
            value={form.cctpBridgeProtocolFeeLabel}
            onChange={(value) => patch("cctpBridgeProtocolFeeLabel", value)}
          />
          <TextField
            id="cctp-bridge-cctp-fee-label"
            label="Bridge CCTP fee label"
            value={form.cctpBridgeCctpFeeLabel}
            onChange={(value) => patch("cctpBridgeCctpFeeLabel", value)}
          />
          <TextField
            id="cctp-bridge-relayer-fee-label"
            label="Bridge relayer fee label"
            value={form.cctpBridgeRelayerFeeLabel}
            onChange={(value) => patch("cctpBridgeRelayerFeeLabel", value)}
          />
          <TextField
            id="cctp-bridge-total-burn-label"
            label="Bridge total burn label"
            value={form.cctpBridgeTotalBurnLabel}
            onChange={(value) => patch("cctpBridgeTotalBurnLabel", value)}
          />
          <TextField
            id="cctp-bridge-net-received-label"
            label="Bridge net received label"
            value={form.cctpBridgeNetReceivedLabel}
            onChange={(value) => patch("cctpBridgeNetReceivedLabel", value)}
          />
          <TextField
            id="cctp-bridge-quoting-label"
            label="Bridge quoting label"
            value={form.cctpBridgeQuotingLabel}
            onChange={(value) => patch("cctpBridgeQuotingLabel", value)}
          />
          <TextField
            id="cctp-bridge-submitting-label"
            label="Bridge submitting label"
            value={form.cctpBridgeSubmittingLabel}
            onChange={(value) => patch("cctpBridgeSubmittingLabel", value)}
          />
          <TextField
            id="cctp-bridge-polling-label"
            label="Bridge polling label"
            value={form.cctpBridgePollingLabel}
            onChange={(value) => patch("cctpBridgePollingLabel", value)}
          />
          <TextField
            id="cctp-bridge-source-hash-label"
            label="Bridge source hash label"
            value={form.cctpBridgeSourceHashLabel}
            onChange={(value) => patch("cctpBridgeSourceHashLabel", value)}
          />
          <TextField
            id="cctp-bridge-dest-hash-label"
            label="Bridge destination hash label"
            value={form.cctpBridgeDestHashLabel}
            onChange={(value) => patch("cctpBridgeDestHashLabel", value)}
          />
          <TextField
            id="cctp-bridge-success-body"
            label="Bridge success body"
            value={form.cctpBridgeSuccessBody}
            onChange={(value) => patch("cctpBridgeSuccessBody", value)}
          />
          <TextField
            id="cctp-bridge-quote-failed-error"
            label="Bridge quote failed error"
            value={form.cctpBridgeQuoteFailedError}
            onChange={(value) => patch("cctpBridgeQuoteFailedError", value)}
          />
          <TextField
            id="cctp-bridge-submit-failed-error"
            label="Bridge submit failed error"
            value={form.cctpBridgeSubmitFailedError}
            onChange={(value) => patch("cctpBridgeSubmitFailedError", value)}
          />
          <BodyField
            id="cctp-bridge-timeout-error"
            label="Bridge timeout error"
            value={form.cctpBridgeTimeoutError}
            onChange={(value) => patch("cctpBridgeTimeoutError", value)}
          />
          <TextField
            id="cctp-bridge-insufficient-balance-error"
            label="Bridge insufficient balance error"
            value={form.cctpBridgeInsufficientBalanceError}
            onChange={(value) =>
              patch("cctpBridgeInsufficientBalanceError", value)
            }
          />
          <TextField
            id="cctp-bridge-invalid-amount-error"
            label="Bridge invalid amount error"
            value={form.cctpBridgeInvalidAmountError}
            onChange={(value) => patch("cctpBridgeInvalidAmountError", value)}
          />
          <TextField
            id="cctp-bridge-no-destination-error"
            label="Bridge no destination error"
            value={form.cctpBridgeNoDestinationError}
            onChange={(value) => patch("cctpBridgeNoDestinationError", value)}
          />
          <TextField
            id="cctp-bridge-view-on-explorer-label"
            label="Bridge view on explorer label"
            value={form.cctpBridgeViewOnExplorerLabel}
            onChange={(value) => patch("cctpBridgeViewOnExplorerLabel", value)}
          />
          <TextField
            id="cctp-bridge-done-label"
            label="Bridge done label"
            value={form.cctpBridgeDoneLabel}
            onChange={(value) => patch("cctpBridgeDoneLabel", value)}
          />
          <TextField
            id="confirm-transfer-title"
            label="Confirm transfer title"
            value={form.confirmTransferTitle}
            onChange={(value) => patch("confirmTransferTitle", value)}
          />
          <BodyField
            id="confirm-transfer-body"
            label="Confirm transfer body"
            value={form.confirmTransferBody}
            onChange={(value) => patch("confirmTransferBody", value)}
          />
          <TextField
            id="confirm-transfer-confirm"
            label="Confirm transfer confirm"
            value={form.confirmTransferConfirm}
            onChange={(value) => patch("confirmTransferConfirm", value)}
          />
          <TextField
            id="confirm-transfer-reject"
            label="Confirm transfer reject"
            value={form.confirmTransferReject}
            onChange={(value) => patch("confirmTransferReject", value)}
          />
          <TextField
            id="confirm-transfer-intent"
            label="Confirm transfer intent"
            value={form.confirmTransferIntentLabel}
            onChange={(value) => patch("confirmTransferIntentLabel", value)}
          />
          <TextField
            id="confirm-transfer-amount-label"
            label="Confirm transfer amount label"
            value={form.confirmTransferAmountLabel}
            onChange={(value) => patch("confirmTransferAmountLabel", value)}
          />
          <TextField
            id="confirm-transfer-token-label"
            label="Confirm transfer token label"
            value={form.confirmTransferTokenLabel}
            onChange={(value) => patch("confirmTransferTokenLabel", value)}
          />
          <TextField
            id="confirm-transfer-receiver-label"
            label="Confirm transfer receiver label"
            value={form.confirmTransferReceiverLabel}
            onChange={(value) => patch("confirmTransferReceiverLabel", value)}
          />
          <TextField
            id="confirm-transfer-chain-label"
            label="Confirm transfer chain label"
            value={form.confirmTransferChainLabel}
            onChange={(value) => patch("confirmTransferChainLabel", value)}
          />
          <TextField
            id="confirm-approve-title"
            label="Confirm approval title"
            value={form.confirmApproveTitle}
            onChange={(value) => patch("confirmApproveTitle", value)}
          />
          <BodyField
            id="confirm-approve-body"
            label="Confirm approval body"
            value={form.confirmApproveBody}
            onChange={(value) => patch("confirmApproveBody", value)}
          />
          <TextField
            id="confirm-approve-spender"
            label="Confirm approval spender"
            value={form.confirmApproveSpenderLabel}
            onChange={(value) => patch("confirmApproveSpenderLabel", value)}
          />
          <TextField
            id="confirm-approve-intent"
            label="Confirm approval intent"
            value={form.confirmApproveIntentLabel}
            onChange={(value) => patch("confirmApproveIntentLabel", value)}
          />
          <TextField
            id="onramp-title"
            label="Onramp title"
            value={form.onrampTitle}
            onChange={(value) => patch("onrampTitle", value)}
          />
          <BodyField
            id="onramp-body"
            label="Onramp body ({token}, {network})"
            value={form.onrampBody}
            onChange={(value) => patch("onrampBody", value)}
          />
          <TextField
            id="onramp-destination-label"
            label="Onramp destination label"
            value={form.onrampDestinationLabel}
            onChange={(value) => patch("onrampDestinationLabel", value)}
          />
          <TextField
            id="onramp-close"
            label="Onramp close"
            value={form.onrampCloseLabel}
            onChange={(value) => patch("onrampCloseLabel", value)}
          />
          <TextField
            id="onramp-open"
            label="Onramp open"
            value={form.onrampOpenLabel}
            onChange={(value) => patch("onrampOpenLabel", value)}
          />
          <TextField
            id="onramp-reopen"
            label="Onramp reopen"
            value={form.onrampReopenLabel}
            onChange={(value) => patch("onrampReopenLabel", value)}
          />
          <BodyField
            id="onramp-popup-ready"
            label="Onramp popup ready hint"
            value={form.onrampPopupReadyBody}
            onChange={(value) => patch("onrampPopupReadyBody", value)}
          />
          <BodyField
            id="onramp-popup-opened"
            label="Onramp popup opened hint"
            value={form.onrampPopupOpenedBody}
            onChange={(value) => patch("onrampPopupOpenedBody", value)}
          />
          <TextField
            id="onramp-loading-label"
            label="Onramp loading label"
            value={form.onrampLoadingLabel}
            onChange={(value) => patch("onrampLoadingLabel", value)}
          />
          <TextField
            id="onramp-preparing-label"
            label="Onramp preparing label"
            value={form.onrampPreparingLabel}
            onChange={(value) => patch("onrampPreparingLabel", value)}
          />
          <TextField
            id="transfer-tokens-title"
            label="Transfer modal title"
            value={form.transferTokensTitle}
            onChange={(value) => patch("transferTokensTitle", value)}
          />
          <TextField
            id="transfer-tokens-send"
            label="Transfer send"
            value={form.transferTokensSend}
            onChange={(value) => patch("transferTokensSend", value)}
          />
          <TextField
            id="transfer-tokens-cancel"
            label="Transfer cancel"
            value={form.transferTokensCancel}
            onChange={(value) => patch("transferTokensCancel", value)}
          />
          <TextField
            id="send-native-title"
            label="Native send title"
            value={form.sendNativeTokenTitle}
            onChange={(value) => patch("sendNativeTokenTitle", value)}
          />
          <TextField
            id="send-native-send"
            label="Native send"
            value={form.sendNativeTokenSend}
            onChange={(value) => patch("sendNativeTokenSend", value)}
          />
          <TextField
            id="send-native-cancel"
            label="Native cancel"
            value={form.sendNativeTokenCancel}
            onChange={(value) => patch("sendNativeTokenCancel", value)}
          />
          <TextField
            id="send-native-max"
            label="Native Max"
            value={form.sendNativeTokenMax}
            onChange={(value) => patch("sendNativeTokenMax", value)}
          />
          <TextField
            id="send-native-fee"
            label="Native fee label"
            value={form.sendNativeTokenFee}
            onChange={(value) => patch("sendNativeTokenFee", value)}
          />
          <BodyField
            id="send-native-token-body"
            label="Send native token body"
            value={form.sendNativeTokenBody}
            onChange={(value) => patch("sendNativeTokenBody", value)}
          />
          <TextField
            id="send-native-token-amount-label"
            label="Send native token amount label"
            value={form.sendNativeTokenAmountLabel}
            onChange={(value) => patch("sendNativeTokenAmountLabel", value)}
          />
          <TextField
            id="send-native-token-amount-placeholder"
            label="Send native token amount placeholder"
            value={form.sendNativeTokenAmountPlaceholder}
            onChange={(value) =>
              patch("sendNativeTokenAmountPlaceholder", value)
            }
          />
          <TextField
            id="send-native-token-recipient-label"
            label="Send native token recipient label"
            value={form.sendNativeTokenRecipientLabel}
            onChange={(value) => patch("sendNativeTokenRecipientLabel", value)}
          />
          <TextField
            id="send-native-token-recipient-placeholder"
            label="Send native token recipient placeholder"
            value={form.sendNativeTokenRecipientPlaceholder}
            onChange={(value) =>
              patch("sendNativeTokenRecipientPlaceholder", value)
            }
          />
          <TextField
            id="send-native-token-scan-qr-label"
            label="Send native token scan QR label"
            value={form.sendNativeTokenScanQrLabel}
            onChange={(value) => patch("sendNativeTokenScanQrLabel", value)}
          />
          <TextField
            id="send-native-token-fee-estimating-label"
            label="Send native token fee estimating label"
            value={form.sendNativeTokenFeeEstimatingLabel}
            onChange={(value) =>
              patch("sendNativeTokenFeeEstimatingLabel", value)
            }
          />
          <TextField
            id="send-native-token-fee-estimate-failed-error"
            label="Send native token fee estimate failed error"
            value={form.sendNativeTokenFeeEstimateFailedError}
            onChange={(value) =>
              patch("sendNativeTokenFeeEstimateFailedError", value)
            }
          />
          <TextField
            id="send-native-token-you-send-label"
            label="Send native token you send label"
            value={form.sendNativeTokenYouSendLabel}
            onChange={(value) => patch("sendNativeTokenYouSendLabel", value)}
          />
          <TextField
            id="send-native-token-they-receive-label"
            label="Send native token they receive label"
            value={form.sendNativeTokenTheyReceiveLabel}
            onChange={(value) =>
              patch("sendNativeTokenTheyReceiveLabel", value)
            }
          />
          <TextField
            id="send-native-token-invalid-amount-error"
            label="Send native token invalid amount error"
            value={form.sendNativeTokenInvalidAmountError}
            onChange={(value) =>
              patch("sendNativeTokenInvalidAmountError", value)
            }
          />
          <TextField
            id="send-native-token-insufficient-balance-error"
            label="Send native token insufficient balance error"
            value={form.sendNativeTokenInsufficientBalanceError}
            onChange={(value) =>
              patch("sendNativeTokenInsufficientBalanceError", value)
            }
          />
          <TextField
            id="send-native-token-invalid-address-error"
            label="Send native token invalid address error"
            value={form.sendNativeTokenInvalidAddressError}
            onChange={(value) =>
              patch("sendNativeTokenInvalidAddressError", value)
            }
          />
          <TextField
            id="send-native-token-send-failed-error"
            label="Send native token send failed error"
            value={form.sendNativeTokenSendFailedError}
            onChange={(value) => patch("sendNativeTokenSendFailedError", value)}
          />
          <TextField
            id="grant-permission-title"
            label="Grant permission title"
            value={form.grantPermissionTitle}
            onChange={(value) => patch("grantPermissionTitle", value)}
          />
          <TextField
            id="grant-permission-kind"
            label="Grant permission kind (eyebrow)"
            value={form.grantPermissionKindLabel}
            onChange={(value) => patch("grantPermissionKindLabel", value)}
          />
          <TextField
            id="grant-permission-amount-label"
            label="Grant amount row label"
            value={form.grantPermissionAmountLabel}
            onChange={(value) => patch("grantPermissionAmountLabel", value)}
          />
          <TextField
            id="grant-permission-window-label"
            label="Grant transfer window label"
            value={form.grantPermissionTransferWindowLabel}
            onChange={(value) =>
              patch("grantPermissionTransferWindowLabel", value)
            }
          />
          <TextField
            id="grant-permission-grant"
            label="Grant permission confirm"
            value={form.grantPermissionGrant}
            onChange={(value) => patch("grantPermissionGrant", value)}
          />
          <TextField
            id="grant-permission-reject"
            label="Grant permission reject"
            value={form.grantPermissionReject}
            onChange={(value) => patch("grantPermissionReject", value)}
          />
          <TextField
            id="grant-permission-justification-label"
            label="Grant permission justification label"
            value={form.grantPermissionJustificationLabel}
            onChange={(value) =>
              patch("grantPermissionJustificationLabel", value)
            }
          />
          <TextField
            id="grant-permission-view-on-explorer-label"
            label="Grant permission view on explorer label"
            value={form.grantPermissionViewOnExplorerLabel}
            onChange={(value) =>
              patch("grantPermissionViewOnExplorerLabel", value)
            }
          />
          <TextField
            id="grant-permission-advanced-label"
            label="Grant permission advanced label"
            value={form.grantPermissionAdvancedLabel}
            onChange={(value) => patch("grantPermissionAdvancedLabel", value)}
          />
          <BodyField
            id="grant-execution-permission-body"
            label="Grant permission body"
            value={form.grantExecutionPermissionBody}
            onChange={(value) => patch("grantExecutionPermissionBody", value)}
          />
          <TextField
            id="grant-execution-permission-host-label"
            label="Grant permission host label"
            value={form.grantExecutionPermissionHostLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionHostLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-to-label"
            label="Grant permission to label"
            value={form.grantExecutionPermissionToLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionToLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-chain-label"
            label="Grant permission chain label"
            value={form.grantExecutionPermissionChainLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionChainLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-permission-type-label"
            label="Grant permission permission type label"
            value={form.grantExecutionPermissionPermissionTypeLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionPermissionTypeLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-token-label"
            label="Grant permission token label"
            value={form.grantExecutionPermissionTokenLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionTokenLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-period-amount-label"
            label="Grant permission period amount label"
            value={form.grantExecutionPermissionPeriodAmountLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionPeriodAmountLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-period-amount-placeholder"
            label="Grant permission period amount placeholder"
            value={form.grantExecutionPermissionPeriodAmountPlaceholder}
            onChange={(value) =>
              patch("grantExecutionPermissionPeriodAmountPlaceholder", value)
            }
          />
          <TextField
            id="grant-execution-permission-period-duration-label"
            label="Grant permission period duration label"
            value={form.grantExecutionPermissionPeriodDurationLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionPeriodDurationLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-period-duration-placeholder"
            label="Grant permission period duration placeholder"
            value={form.grantExecutionPermissionPeriodDurationPlaceholder}
            onChange={(value) =>
              patch("grantExecutionPermissionPeriodDurationPlaceholder", value)
            }
          />
          <TextField
            id="grant-execution-permission-period-duration-hint"
            label="Grant permission period duration hint"
            value={form.grantExecutionPermissionPeriodDurationHint}
            onChange={(value) =>
              patch("grantExecutionPermissionPeriodDurationHint", value)
            }
          />
          <TextField
            id="grant-execution-permission-start-label"
            label="Grant permission start label"
            value={form.grantExecutionPermissionStartLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionStartLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-end-label"
            label="Grant permission end label"
            value={form.grantExecutionPermissionEndLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionEndLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-memo-label"
            label="Grant permission memo label"
            value={form.grantExecutionPermissionMemoLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionMemoLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-memo-placeholder"
            label="Grant permission memo placeholder"
            value={form.grantExecutionPermissionMemoPlaceholder}
            onChange={(value) =>
              patch("grantExecutionPermissionMemoPlaceholder", value)
            }
          />
          <TextField
            id="grant-execution-permission-invalid-amount-error"
            label="Grant permission invalid amount error"
            value={form.grantExecutionPermissionInvalidAmountError}
            onChange={(value) =>
              patch("grantExecutionPermissionInvalidAmountError", value)
            }
          />
          <TextField
            id="grant-execution-permission-invalid-duration-error"
            label="Grant permission invalid duration error"
            value={form.grantExecutionPermissionInvalidDurationError}
            onChange={(value) =>
              patch("grantExecutionPermissionInvalidDurationError", value)
            }
          />
          <TextField
            id="grant-execution-permission-next-label"
            label="Grant permission next label"
            value={form.grantExecutionPermissionNextLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionNextLabel", value)
            }
          />
          <TextField
            id="grant-execution-permission-appended-caveat-kind-label"
            label="Grant permission appended caveat kind label"
            value={form.grantExecutionPermissionAppendedCaveatKindLabel}
            onChange={(value) =>
              patch("grantExecutionPermissionAppendedCaveatKindLabel", value)
            }
          />
          <TextField
            id="cancel-delegation-title"
            label="Cancel permission title"
            value={form.cancelDelegationTitle}
            onChange={(value) => patch("cancelDelegationTitle", value)}
          />
          <TextField
            id="cancel-delegation-confirm"
            label="Cancel permission confirm"
            value={form.cancelDelegationConfirm}
            onChange={(value) => patch("cancelDelegationConfirm", value)}
          />
          <TextField
            id="cancel-delegation-reject"
            label="Cancel permission keep"
            value={form.cancelDelegationReject}
            onChange={(value) => patch("cancelDelegationReject", value)}
          />
          <TextField
            id="cancel-delegation-skip-onchain-label"
            label="Cancel permission skip onchain label"
            value={form.cancelDelegationSkipOnchainLabel}
            onChange={(value) =>
              patch("cancelDelegationSkipOnchainLabel", value)
            }
          />
          <TextField
            id="cancel-delegation-insufficient-balance"
            label="Cancel permission — insufficient balance"
            value={form.cancelDelegationInsufficientBalanceError}
            onChange={(value) =>
              patch("cancelDelegationInsufficientBalanceError", value)
            }
          />
          <BodyField
            id="cancel-delegation-body"
            label="Cancel delegation body"
            value={form.cancelDelegationBody}
            onChange={(value) => patch("cancelDelegationBody", value)}
          />
          <TextField
            id="cancel-delegation-host-label"
            label="Cancel delegation host label"
            value={form.cancelDelegationHostLabel}
            onChange={(value) => patch("cancelDelegationHostLabel", value)}
          />
          <TextField
            id="cancel-delegation-chain-label"
            label="Cancel delegation chain label"
            value={form.cancelDelegationChainLabel}
            onChange={(value) => patch("cancelDelegationChainLabel", value)}
          />
          <TextField
            id="cancel-delegation-signing-message"
            label="Cancel delegation signing message"
            value={form.cancelDelegationSigningMessage}
            onChange={(value) => patch("cancelDelegationSigningMessage", value)}
          />
          <TextField
            id="cancel-delegation-waiting-message"
            label="Cancel delegation waiting message"
            value={form.cancelDelegationWaitingMessage}
            onChange={(value) => patch("cancelDelegationWaitingMessage", value)}
          />
          <TextField
            id="activate-offline-permissions-title"
            label="Activate offline permissions title"
            value={form.activateOfflinePermissionsTitle}
            onChange={(value) =>
              patch("activateOfflinePermissionsTitle", value)
            }
          />
          <TextField
            id="activate-offline-permissions-body"
            label="Activate offline permissions body"
            value={form.activateOfflinePermissionsBody}
            onChange={(value) => patch("activateOfflinePermissionsBody", value)}
          />
          <TextField
            id="activate-offline-permissions-chains-label"
            label="Activate offline permissions chains label"
            value={form.activateOfflinePermissionsChainsLabel}
            onChange={(value) =>
              patch("activateOfflinePermissionsChainsLabel", value)
            }
          />
          <TextField
            id="activate-offline-permissions-pay-from-label"
            label="Activate offline permissions pay from label"
            value={form.activateOfflinePermissionsPayFromLabel}
            onChange={(value) =>
              patch("activateOfflinePermissionsPayFromLabel", value)
            }
          />
          <TextField
            id="activate-offline-permissions-fee-label"
            label="Activate offline permissions fee label"
            value={form.activateOfflinePermissionsFeeLabel}
            onChange={(value) =>
              patch("activateOfflinePermissionsFeeLabel", value)
            }
          />
          <TextField
            id="activate-offline-permissions-insufficient-balance-error"
            label="Activate offline permissions insufficient balance error"
            value={form.activateOfflinePermissionsInsufficientBalanceError}
            onChange={(value) =>
              patch("activateOfflinePermissionsInsufficientBalanceError", value)
            }
          />
          <TextField
            id="activate-offline-permissions-no-usdc-error"
            label="Activate offline permissions no USDC error"
            value={form.activateOfflinePermissionsNoUsdcError}
            onChange={(value) =>
              patch("activateOfflinePermissionsNoUsdcError", value)
            }
          />
          <TextField
            id="activate-offline-permissions-confirm"
            label="Activate offline permissions confirm"
            value={form.activateOfflinePermissionsConfirm}
            onChange={(value) =>
              patch("activateOfflinePermissionsConfirm", value)
            }
          />
          <TextField
            id="activate-offline-permissions-reject"
            label="Activate offline permissions reject"
            value={form.activateOfflinePermissionsReject}
            onChange={(value) =>
              patch("activateOfflinePermissionsReject", value)
            }
          />
          <TextField
            id="transfer-tokens-sent-title"
            label="Transfer sent title"
            value={form.transferTokensSentTitle}
            onChange={(value) => patch("transferTokensSentTitle", value)}
          />
          <TextField
            id="transfer-tokens-view-explorer"
            label="Transfer view on explorer"
            value={form.transferTokensViewExplorer}
            onChange={(value) => patch("transferTokensViewExplorer", value)}
          />
          <TextField
            id="transfer-tokens-done"
            label="Transfer done"
            value={form.transferTokensDone}
            onChange={(value) => patch("transferTokensDone", value)}
          />
          <TextField
            id="transfer-tokens-body"
            label="Send token body"
            value={form.transferTokensBody}
            onChange={(value) => patch("transferTokensBody", value)}
          />
          <TextField
            id="transfer-tokens-amount-label"
            label="Send token amount label"
            value={form.transferTokensAmountLabel}
            onChange={(value) => patch("transferTokensAmountLabel", value)}
          />
          <TextField
            id="transfer-tokens-amount-placeholder"
            label="Send token amount placeholder"
            value={form.transferTokensAmountPlaceholder}
            onChange={(value) =>
              patch("transferTokensAmountPlaceholder", value)
            }
          />
          <TextField
            id="transfer-tokens-recipient-label"
            label="Send token recipient label"
            value={form.transferTokensRecipientLabel}
            onChange={(value) => patch("transferTokensRecipientLabel", value)}
          />
          <TextField
            id="transfer-tokens-recipient-placeholder"
            label="Send token recipient placeholder"
            value={form.transferTokensRecipientPlaceholder}
            onChange={(value) =>
              patch("transferTokensRecipientPlaceholder", value)
            }
          />
          <TextField
            id="transfer-tokens-scan-qr-label"
            label="Send token scan QR label"
            value={form.transferTokensScanQrLabel}
            onChange={(value) => patch("transferTokensScanQrLabel", value)}
          />
          <TextField
            id="transfer-tokens-invalid-amount-error"
            label="Send token invalid amount error"
            value={form.transferTokensInvalidAmountError}
            onChange={(value) =>
              patch("transferTokensInvalidAmountError", value)
            }
          />
          <TextField
            id="transfer-tokens-insufficient-balance-error"
            label="Send token insufficient balance error"
            value={form.transferTokensInsufficientBalanceError}
            onChange={(value) =>
              patch("transferTokensInsufficientBalanceError", value)
            }
          />
          <TextField
            id="transfer-tokens-invalid-address-error"
            label="Send token invalid address error"
            value={form.transferTokensInvalidAddressError}
            onChange={(value) =>
              patch("transferTokensInvalidAddressError", value)
            }
          />
          <TextField
            id="transfer-tokens-send-failed-error"
            label="Send token send failed error"
            value={form.transferTokensSendFailedError}
            onChange={(value) => patch("transferTokensSendFailedError", value)}
          />
          <TextField
            id="transfer-tokens-sent-body"
            label="Send token sent body"
            value={form.transferTokensSentBody}
            onChange={(value) => patch("transferTokensSentBody", value)}
          />
          <TextField
            id="transfer-tokens-hash-label"
            label="Send token hash label"
            value={form.transferTokensHashLabel}
            onChange={(value) => patch("transferTokensHashLabel", value)}
          />
          <TextField
            id="transfer-tokens-copy-hash-label"
            label="Send token copy hash label"
            value={form.transferTokensCopyHashLabel}
            onChange={(value) => patch("transferTokensCopyHashLabel", value)}
          />
          <TextField
            id="transfer-tokens-hash-copied-label"
            label="Send token hash copied label"
            value={form.transferTokensHashCopiedLabel}
            onChange={(value) => patch("transferTokensHashCopiedLabel", value)}
          />
          <TextField
            id="transfer-tokens-hash-copy-failed-label"
            label="Send token hash copy failed label"
            value={form.transferTokensHashCopyFailedLabel}
            onChange={(value) =>
              patch("transferTokensHashCopyFailedLabel", value)
            }
          />
          <TextField
            id="passkey-prompt-unlock-title"
            label="Passkey unlock title"
            value={form.passkeyPromptUnlockTitle}
            onChange={(value) => patch("passkeyPromptUnlockTitle", value)}
          />
          <TextField
            id="passkey-prompt-create-title"
            label="Passkey create title"
            value={form.passkeyPromptCreateTitle}
            onChange={(value) => patch("passkeyPromptCreateTitle", value)}
          />
          <TextField
            id="passkey-prompt-sign-title"
            label="Passkey sign title"
            value={form.passkeyPromptSignTitle}
            onChange={(value) => patch("passkeyPromptSignTitle", value)}
          />
          <TextField
            id="passkey-prompt-encrypt-title"
            label="Passkey encrypt title"
            value={form.passkeyPromptEncryptTitle}
            onChange={(value) => patch("passkeyPromptEncryptTitle", value)}
          />
          <TextField
            id="passkey-prompt-decrypt-title"
            label="Passkey decrypt title"
            value={form.passkeyPromptDecryptTitle}
            onChange={(value) => patch("passkeyPromptDecryptTitle", value)}
          />
          <TextField
            id="passkey-prompt-relayer-title"
            label="Passkey relayer auth title"
            value={form.passkeyPromptRelayerTitle}
            onChange={(value) => patch("passkeyPromptRelayerTitle", value)}
          />
          <TextField
            id="passkey-prompt-backup-title"
            label="Passkey backup title"
            value={form.passkeyPromptBackupTitle}
            onChange={(value) => patch("passkeyPromptBackupTitle", value)}
          />
          <TextField
            id="passkey-prompt-export-title"
            label="Passkey export key title"
            value={form.passkeyPromptExportPrivateKeyTitle}
            onChange={(value) =>
              patch("passkeyPromptExportPrivateKeyTitle", value)
            }
          />
          <TextField
            id="passkey-prompt-unlock-body"
            label="Passkey prompt unlock body"
            value={form.passkeyPromptUnlockBody}
            onChange={(value) => patch("passkeyPromptUnlockBody", value)}
          />
          <BodyField
            id="passkey-prompt-create-body"
            label="Passkey prompt create body"
            value={form.passkeyPromptCreateBody}
            onChange={(value) => patch("passkeyPromptCreateBody", value)}
          />
          <TextField
            id="passkey-prompt-sign-body"
            label="Passkey prompt sign body"
            value={form.passkeyPromptSignBody}
            onChange={(value) => patch("passkeyPromptSignBody", value)}
          />
          <BodyField
            id="passkey-prompt-encrypt-body"
            label="Passkey prompt encrypt body"
            value={form.passkeyPromptEncryptBody}
            onChange={(value) => patch("passkeyPromptEncryptBody", value)}
          />
          <TextField
            id="passkey-prompt-decrypt-body"
            label="Passkey prompt decrypt body"
            value={form.passkeyPromptDecryptBody}
            onChange={(value) => patch("passkeyPromptDecryptBody", value)}
          />
          <TextField
            id="passkey-prompt-relayer-auth-body"
            label="Passkey prompt relayer auth body"
            value={form.passkeyPromptRelayerAuthBody}
            onChange={(value) => patch("passkeyPromptRelayerAuthBody", value)}
          />
          <BodyField
            id="passkey-prompt-backup-body"
            label="Passkey prompt backup body"
            value={form.passkeyPromptBackupBody}
            onChange={(value) => patch("passkeyPromptBackupBody", value)}
          />
          <TextField
            id="passkey-prompt-export-private-key-body"
            label="Passkey prompt export private key body"
            value={form.passkeyPromptExportPrivateKeyBody}
            onChange={(value) =>
              patch("passkeyPromptExportPrivateKeyBody", value)
            }
          />
          <TextField
            id="passkey-prompt-wallet-upgrade-title"
            label="Passkey prompt wallet upgrade title"
            value={form.passkeyPromptWalletUpgradeTitle}
            onChange={(value) =>
              patch("passkeyPromptWalletUpgradeTitle", value)
            }
          />
          <BodyField
            id="passkey-prompt-wallet-upgrade-body"
            label="Passkey prompt wallet upgrade body"
            value={form.passkeyPromptWalletUpgradeBody}
            onChange={(value) => patch("passkeyPromptWalletUpgradeBody", value)}
          />
          <TextField
            id="passkey-prompt-approve-transaction-title"
            label="Passkey prompt approve transaction title"
            value={form.passkeyPromptApproveTransactionTitle}
            onChange={(value) =>
              patch("passkeyPromptApproveTransactionTitle", value)
            }
          />
          <TextField
            id="passkey-prompt-approve-transaction-body"
            label="Passkey prompt approve transaction body"
            value={form.passkeyPromptApproveTransactionBody}
            onChange={(value) =>
              patch("passkeyPromptApproveTransactionBody", value)
            }
          />
          <TextField
            id="passkey-prompt-adjust-fee-title"
            label="Passkey prompt adjust fee title"
            value={form.passkeyPromptAdjustFeeTitle}
            onChange={(value) => patch("passkeyPromptAdjustFeeTitle", value)}
          />
          <BodyField
            id="passkey-prompt-adjust-fee-body"
            label="Passkey prompt adjust fee body"
            value={form.passkeyPromptAdjustFeeBody}
            onChange={(value) => patch("passkeyPromptAdjustFeeBody", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="paymentFee">
        <AccordionTrigger>Network fee</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="payment-fee-title"
            label="Title (1Shot Relayer)"
            value={form.paymentFeeTitle}
            onChange={(value) => patch("paymentFeeTitle", value)}
          />
          <TextField
            id="payment-fee-native-title"
            label="Title (native asset)"
            value={form.paymentFeeNativeTitle}
            onChange={(value) => patch("paymentFeeNativeTitle", value)}
          />
          <TextField
            id="payment-fee-estimated-fee-label"
            label="Estimated fee label"
            value={form.paymentFeeEstimatedFeeLabel}
            onChange={(value) => patch("paymentFeeEstimatedFeeLabel", value)}
          />
          <TextField
            id="payment-fee-final-fee-label"
            label="Final fee label"
            value={form.paymentFeeFinalFeeLabel}
            onChange={(value) => patch("paymentFeeFinalFeeLabel", value)}
          />
          <TextField
            id="payment-fee-pay-with-label"
            label="Pay with label"
            value={form.paymentFeePayWithLabel}
            onChange={(value) => patch("paymentFeePayWithLabel", value)}
          />
          <TextField
            id="payment-fee-select-token-placeholder"
            label="Select token placeholder"
            value={form.paymentFeeSelectTokenPlaceholder}
            onChange={(value) =>
              patch("paymentFeeSelectTokenPlaceholder", value)
            }
          />
          <TextField
            id="payment-fee-paid-on-notice"
            label="Paid on notice ({chainLabel})"
            value={form.paymentFeePaidOnNotice}
            onChange={(value) => patch("paymentFeePaidOnNotice", value)}
          />
          <TextField
            id="payment-fee-token-chain-label"
            label="Token chain suffix ({chainLabel})"
            value={form.paymentFeeTokenChainLabel}
            onChange={(value) => patch("paymentFeeTokenChainLabel", value)}
          />
          <TextField
            id="payment-fee-pay-with-summary"
            label="Pay with summary ({symbol}, {chainLabel})"
            value={form.paymentFeePayWithSummary}
            onChange={(value) => patch("paymentFeePayWithSummary", value)}
          />
          <TextField
            id="payment-fee-quote-failed-error"
            label="Quote failed error"
            value={form.paymentFeeQuoteFailedError}
            onChange={(value) => patch("paymentFeeQuoteFailedError", value)}
          />
          <TextField
            id="payment-fee-quote-updating-label"
            label="Quote updating label"
            value={form.paymentFeeQuoteUpdatingLabel}
            onChange={(value) => patch("paymentFeeQuoteUpdatingLabel", value)}
          />
          <TextField
            id="payment-fee-quote-valid-label"
            label="Quote valid label ({seconds})"
            value={form.paymentFeeQuoteValidLabel}
            onChange={(value) => patch("paymentFeeQuoteValidLabel", value)}
          />
          <BodyField
            id="payment-fee-insufficient-token-error"
            label="Insufficient token error ({symbol})"
            value={form.paymentFeeInsufficientTokenError}
            onChange={(value) =>
              patch("paymentFeeInsufficientTokenError", value)
            }
          />
          <BodyField
            id="payment-fee-amount-plus-fee-error"
            label="Amount plus fee error ({fee}, {symbol})"
            value={form.paymentFeeAmountPlusFeeError}
            onChange={(value) => patch("paymentFeeAmountPlusFeeError", value)}
          />
          <BodyField
            id="payment-fee-blocked-format-notice"
            label="Solana: unsupported format notice ({symbol})"
            value={form.paymentFeeBlockedFormatNotice}
            onChange={(value) => patch("paymentFeeBlockedFormatNotice", value)}
          />
          <BodyField
            id="payment-fee-blocked-durable-nonce-notice"
            label="Solana: durable nonce notice ({symbol})"
            value={form.paymentFeeBlockedDurableNonceNotice}
            onChange={(value) =>
              patch("paymentFeeBlockedDurableNonceNotice", value)
            }
          />
          <BodyField
            id="payment-fee-blocked-too-large-notice"
            label="Solana: too large notice ({symbol})"
            value={form.paymentFeeBlockedTooLargeNotice}
            onChange={(value) =>
              patch("paymentFeeBlockedTooLargeNotice", value)
            }
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="solanaBridge">
        <AccordionTrigger>Solana bridge</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="solana-bridge-title"
            label="Title"
            value={form.solanaBridgeTitle}
            onChange={(value) => patch("solanaBridgeTitle", value)}
          />
          <BodyField
            id="solana-bridge-body"
            label="Body"
            value={form.solanaBridgeBody}
            onChange={(value) => patch("solanaBridgeBody", value)}
          />
          <TextField
            id="solana-bridge-confirm-title"
            label="Confirm title"
            value={form.solanaBridgeConfirmTitle}
            onChange={(value) => patch("solanaBridgeConfirmTitle", value)}
          />
          <BodyField
            id="solana-bridge-confirm-body"
            label="Confirm body"
            value={form.solanaBridgeConfirmBody}
            onChange={(value) => patch("solanaBridgeConfirmBody", value)}
          />
          <TextField
            id="solana-bridge-amount-label"
            label="Amount label"
            value={form.solanaBridgeAmountLabel}
            onChange={(value) => patch("solanaBridgeAmountLabel", value)}
          />
          <TextField
            id="solana-bridge-amount-placeholder"
            label="Amount placeholder"
            value={form.solanaBridgeAmountPlaceholder}
            onChange={(value) => patch("solanaBridgeAmountPlaceholder", value)}
          />
          <TextField
            id="solana-bridge-source-chain-label"
            label="Source chain label"
            value={form.solanaBridgeSourceChainLabel}
            onChange={(value) => patch("solanaBridgeSourceChainLabel", value)}
          />
          <TextField
            id="solana-bridge-destination-label"
            label="Destination label"
            value={form.solanaBridgeDestinationLabel}
            onChange={(value) => patch("solanaBridgeDestinationLabel", value)}
          />
          <TextField
            id="solana-bridge-destination-placeholder"
            label="Destination placeholder"
            value={form.solanaBridgeDestinationPlaceholder}
            onChange={(value) =>
              patch("solanaBridgeDestinationPlaceholder", value)
            }
          />
          <TextField
            id="solana-bridge-speed-label"
            label="Speed label"
            value={form.solanaBridgeSpeedLabel}
            onChange={(value) => patch("solanaBridgeSpeedLabel", value)}
          />
          <TextField
            id="solana-bridge-speed-fast-label"
            label="Speed fast label"
            value={form.solanaBridgeSpeedFastLabel}
            onChange={(value) => patch("solanaBridgeSpeedFastLabel", value)}
          />
          <TextField
            id="solana-bridge-speed-slow-label"
            label="Speed slow label"
            value={form.solanaBridgeSpeedSlowLabel}
            onChange={(value) => patch("solanaBridgeSpeedSlowLabel", value)}
          />
          <TextField
            id="solana-bridge-recipient-label"
            label="Recipient label"
            value={form.solanaBridgeRecipientLabel}
            onChange={(value) => patch("solanaBridgeRecipientLabel", value)}
          />
          <TextField
            id="solana-bridge-recipient-hint"
            label="Recipient hint"
            value={form.solanaBridgeRecipientHint}
            onChange={(value) => patch("solanaBridgeRecipientHint", value)}
          />
          <TextField
            id="solana-bridge-evm-recipient-placeholder"
            label="EVM recipient placeholder"
            value={form.solanaBridgeEvmRecipientPlaceholder}
            onChange={(value) =>
              patch("solanaBridgeEvmRecipientPlaceholder", value)
            }
          />
          <TextField
            id="solana-bridge-invalid-evm-recipient-error"
            label="Invalid EVM recipient error"
            value={form.solanaBridgeInvalidEvmRecipientError}
            onChange={(value) =>
              patch("solanaBridgeInvalidEvmRecipientError", value)
            }
          />
          <TextField
            id="solana-bridge-get-quote-label"
            label="Get quote label"
            value={form.solanaBridgeGetQuoteLabel}
            onChange={(value) => patch("solanaBridgeGetQuoteLabel", value)}
          />
          <TextField
            id="solana-bridge-confirm-label"
            label="Confirm label"
            value={form.solanaBridgeConfirmLabel}
            onChange={(value) => patch("solanaBridgeConfirmLabel", value)}
          />
          <TextField
            id="solana-bridge-cancel-label"
            label="Cancel label"
            value={form.solanaBridgeCancelLabel}
            onChange={(value) => patch("solanaBridgeCancelLabel", value)}
          />
          <TextField
            id="solana-bridge-back-label"
            label="Back label"
            value={form.solanaBridgeBackLabel}
            onChange={(value) => patch("solanaBridgeBackLabel", value)}
          />
          <TextField
            id="solana-bridge-retry-label"
            label="Retry label"
            value={form.solanaBridgeRetryLabel}
            onChange={(value) => patch("solanaBridgeRetryLabel", value)}
          />
          <TextField
            id="solana-bridge-transfer-amount-label"
            label="Transfer amount label"
            value={form.solanaBridgeTransferAmountLabel}
            onChange={(value) =>
              patch("solanaBridgeTransferAmountLabel", value)
            }
          />
          <TextField
            id="solana-bridge-forward-fee-label"
            label="Forward fee label"
            value={form.solanaBridgeForwardFeeLabel}
            onChange={(value) => patch("solanaBridgeForwardFeeLabel", value)}
          />
          <TextField
            id="solana-bridge-protocol-fee-label"
            label="Protocol fee label"
            value={form.solanaBridgeProtocolFeeLabel}
            onChange={(value) => patch("solanaBridgeProtocolFeeLabel", value)}
          />
          <TextField
            id="solana-bridge-total-burn-label"
            label="Total burn label"
            value={form.solanaBridgeTotalBurnLabel}
            onChange={(value) => patch("solanaBridgeTotalBurnLabel", value)}
          />
          <TextField
            id="solana-bridge-net-received-label"
            label="Net received label"
            value={form.solanaBridgeNetReceivedLabel}
            onChange={(value) => patch("solanaBridgeNetReceivedLabel", value)}
          />
          <BodyField
            id="solana-bridge-sol-network-fee-hint"
            label="SOL network fee hint"
            value={form.solanaBridgeSolNetworkFeeHint}
            onChange={(value) => patch("solanaBridgeSolNetworkFeeHint", value)}
          />
          <BodyField
            id="solana-bridge-relayer-rent-hint"
            label="Relayer rent hint"
            value={form.solanaBridgeRelayerRentHint}
            onChange={(value) => patch("solanaBridgeRelayerRentHint", value)}
          />
          <TextField
            id="solana-bridge-quoting-label"
            label="Quoting label"
            value={form.solanaBridgeQuotingLabel}
            onChange={(value) => patch("solanaBridgeQuotingLabel", value)}
          />
          <TextField
            id="solana-bridge-submitting-label"
            label="Submitting label"
            value={form.solanaBridgeSubmittingLabel}
            onChange={(value) => patch("solanaBridgeSubmittingLabel", value)}
          />
          <TextField
            id="solana-bridge-polling-label"
            label="Polling label"
            value={form.solanaBridgePollingLabel}
            onChange={(value) => patch("solanaBridgePollingLabel", value)}
          />
          <TextField
            id="solana-bridge-source-hash-label"
            label="Source hash label"
            value={form.solanaBridgeSourceHashLabel}
            onChange={(value) => patch("solanaBridgeSourceHashLabel", value)}
          />
          <TextField
            id="solana-bridge-dest-hash-label"
            label="Destination hash label"
            value={form.solanaBridgeDestHashLabel}
            onChange={(value) => patch("solanaBridgeDestHashLabel", value)}
          />
          <TextField
            id="solana-bridge-success-title"
            label="Success title"
            value={form.solanaBridgeSuccessTitle}
            onChange={(value) => patch("solanaBridgeSuccessTitle", value)}
          />
          <TextField
            id="solana-bridge-success-body"
            label="Success body"
            value={form.solanaBridgeSuccessBody}
            onChange={(value) => patch("solanaBridgeSuccessBody", value)}
          />
          <TextField
            id="solana-bridge-quote-failed-error"
            label="Quote failed error"
            value={form.solanaBridgeQuoteFailedError}
            onChange={(value) => patch("solanaBridgeQuoteFailedError", value)}
          />
          <TextField
            id="solana-bridge-submit-failed-error"
            label="Submit failed error"
            value={form.solanaBridgeSubmitFailedError}
            onChange={(value) => patch("solanaBridgeSubmitFailedError", value)}
          />
          <BodyField
            id="solana-bridge-timeout-error"
            label="Timeout error"
            value={form.solanaBridgeTimeoutError}
            onChange={(value) => patch("solanaBridgeTimeoutError", value)}
          />
          <TextField
            id="solana-bridge-insufficient-balance-error"
            label="Insufficient balance error"
            value={form.solanaBridgeInsufficientBalanceError}
            onChange={(value) =>
              patch("solanaBridgeInsufficientBalanceError", value)
            }
          />
          <TextField
            id="solana-bridge-invalid-amount-error"
            label="Invalid amount error"
            value={form.solanaBridgeInvalidAmountError}
            onChange={(value) => patch("solanaBridgeInvalidAmountError", value)}
          />
          <TextField
            id="solana-bridge-no-destination-error"
            label="No destination error"
            value={form.solanaBridgeNoDestinationError}
            onChange={(value) => patch("solanaBridgeNoDestinationError", value)}
          />
          <TextField
            id="solana-bridge-view-on-explorer-label"
            label="View on explorer label"
            value={form.solanaBridgeViewOnExplorerLabel}
            onChange={(value) =>
              patch("solanaBridgeViewOnExplorerLabel", value)
            }
          />
          <TextField
            id="solana-bridge-done-label"
            label="Done label"
            value={form.solanaBridgeDoneLabel}
            onChange={(value) => patch("solanaBridgeDoneLabel", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="relayerSubmit">
        <AccordionTrigger>Relayer submit</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <BodyField
            id="relayer-submit-final-fee-notice"
            label="Final fee notice"
            value={form.relayerSubmitFinalFeeNotice}
            onChange={(value) => patch("relayerSubmitFinalFeeNotice", value)}
          />
          <TextField
            id="relayer-submit-signing-message"
            label="Signing message"
            value={form.relayerSubmitSigningMessage}
            onChange={(value) => patch("relayerSubmitSigningMessage", value)}
          />
          <TextField
            id="relayer-submit-submitted-message"
            label="Submitted message"
            value={form.relayerSubmitSubmittedMessage}
            onChange={(value) => patch("relayerSubmitSubmittedMessage", value)}
          />
          <TextField
            id="relayer-submit-waiting-message"
            label="Waiting message"
            value={form.relayerSubmitWaitingMessage}
            onChange={(value) => patch("relayerSubmitWaitingMessage", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="grant-kit-scope-terms">
        <AccordionTrigger>Permission terms</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="grant-kit-scope-terms-erc20-transfer-kind-label"
            label="ERC-20 transfer kind label"
            value={form.grantKitScopeTermsErc20TransferKindLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsErc20TransferKindLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-erc20-streaming-kind-label"
            label="ERC-20 streaming kind label"
            value={form.grantKitScopeTermsErc20StreamingKindLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsErc20StreamingKindLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-native-transfer-kind-label"
            label="Native transfer kind label"
            value={form.grantKitScopeTermsNativeTransferKindLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsNativeTransferKindLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-native-streaming-kind-label"
            label="Native streaming kind label"
            value={form.grantKitScopeTermsNativeStreamingKindLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsNativeStreamingKindLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-native-period-transfer-kind-label"
            label="Native period transfer kind label"
            value={form.grantKitScopeTermsNativePeriodTransferKindLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsNativePeriodTransferKindLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-erc721-transfer-kind-label"
            label="ERC-721 transfer kind label"
            value={form.grantKitScopeTermsErc721TransferKindLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsErc721TransferKindLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-ownership-transfer-kind-label"
            label="Ownership transfer kind label"
            value={form.grantKitScopeTermsOwnershipTransferKindLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsOwnershipTransferKindLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-function-call-kind-label"
            label="Function call kind label"
            value={form.grantKitScopeTermsFunctionCallKindLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsFunctionCallKindLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-token-label"
            label="Token label"
            value={form.grantKitScopeTermsTokenLabel}
            onChange={(value) => patch("grantKitScopeTermsTokenLabel", value)}
          />
          <TextField
            id="grant-kit-scope-terms-max-amount-label"
            label="Max amount label"
            value={form.grantKitScopeTermsMaxAmountLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsMaxAmountLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-stream-duration-label"
            label="Stream duration label"
            value={form.grantKitScopeTermsStreamDurationLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsStreamDurationLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-amount-per-period-label"
            label="Amount per period label"
            value={form.grantKitScopeTermsAmountPerPeriodLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsAmountPerPeriodLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-reset-period-label"
            label="Reset period label"
            value={form.grantKitScopeTermsResetPeriodLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsResetPeriodLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-starts-label"
            label="Starts label"
            value={form.grantKitScopeTermsStartsLabel}
            onChange={(value) => patch("grantKitScopeTermsStartsLabel", value)}
          />
          <TextField
            id="grant-kit-scope-terms-nft-contract-label"
            label="NFT contract label"
            value={form.grantKitScopeTermsNftContractLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsNftContractLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-token-id-label"
            label="Token ID label"
            value={form.grantKitScopeTermsTokenIdLabel}
            onChange={(value) => patch("grantKitScopeTermsTokenIdLabel", value)}
          />
          <TextField
            id="grant-kit-scope-terms-contract-label"
            label="Contract label"
            value={form.grantKitScopeTermsContractLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsContractLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-new-owner-label"
            label="New owner label"
            value={form.grantKitScopeTermsNewOwnerLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsNewOwnerLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-new-owner-any-label"
            label="New owner any label"
            value={form.grantKitScopeTermsNewOwnerAnyLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsNewOwnerAnyLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-allowed-contracts-label"
            label="Allowed contracts label"
            value={form.grantKitScopeTermsAllowedContractsLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsAllowedContractsLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-allowed-functions-label"
            label="Allowed functions label"
            value={form.grantKitScopeTermsAllowedFunctionsLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsAllowedFunctionsLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-max-value-label"
            label="Max value label"
            value={form.grantKitScopeTermsMaxValueLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsMaxValueLabel", value)
            }
          />
          <TextField
            id="grant-kit-scope-terms-pinned-parameters-label"
            label="Pinned parameters label"
            value={form.grantKitScopeTermsPinnedParametersLabel}
            onChange={(value) =>
              patch("grantKitScopeTermsPinnedParametersLabel", value)
            }
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="grant-li-fi-swap-permission">
        <AccordionTrigger>LI.FI swap permission</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="grant-li-fi-swap-permission-title"
            label="Title"
            value={form.grantLiFiSwapPermissionTitle}
            onChange={(value) => patch("grantLiFiSwapPermissionTitle", value)}
          />
          <BodyField
            id="grant-li-fi-swap-permission-body"
            label="Body"
            value={form.grantLiFiSwapPermissionBody}
            onChange={(value) => patch("grantLiFiSwapPermissionBody", value)}
          />
          <BodyField
            id="grant-li-fi-swap-permission-quote-note"
            label="Quote note"
            value={form.grantLiFiSwapPermissionQuoteNote}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionQuoteNote", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-permission-kind-label"
            label="Permission kind label"
            value={form.grantLiFiSwapPermissionPermissionKindLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionPermissionKindLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-amount-label"
            label="Amount label"
            value={form.grantLiFiSwapPermissionAmountLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionAmountLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-transfer-window-label"
            label="Transfer window label"
            value={form.grantLiFiSwapPermissionTransferWindowLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionTransferWindowLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-end-label"
            label="End label"
            value={form.grantLiFiSwapPermissionEndLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionEndLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-view-on-explorer-label"
            label="View on explorer label"
            value={form.grantLiFiSwapPermissionViewOnExplorerLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionViewOnExplorerLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-host-label"
            label="Host label"
            value={form.grantLiFiSwapPermissionHostLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionHostLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-to-label"
            label="To label"
            value={form.grantLiFiSwapPermissionToLabel}
            onChange={(value) => patch("grantLiFiSwapPermissionToLabel", value)}
          />
          <TextField
            id="grant-li-fi-swap-permission-chain-label"
            label="Chain label"
            value={form.grantLiFiSwapPermissionChainLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionChainLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-permission-type-label"
            label="Permission type label"
            value={form.grantLiFiSwapPermissionPermissionTypeLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionPermissionTypeLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-token-label"
            label="Token label"
            value={form.grantLiFiSwapPermissionTokenLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionTokenLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-period-amount-label"
            label="Period amount label"
            value={form.grantLiFiSwapPermissionPeriodAmountLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionPeriodAmountLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-period-amount-placeholder"
            label="Period amount placeholder"
            value={form.grantLiFiSwapPermissionPeriodAmountPlaceholder}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionPeriodAmountPlaceholder", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-period-duration-label"
            label="Period duration label"
            value={form.grantLiFiSwapPermissionPeriodDurationLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionPeriodDurationLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-period-duration-placeholder"
            label="Period duration placeholder"
            value={form.grantLiFiSwapPermissionPeriodDurationPlaceholder}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionPeriodDurationPlaceholder", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-period-duration-hint"
            label="Period duration hint"
            value={form.grantLiFiSwapPermissionPeriodDurationHint}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionPeriodDurationHint", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-start-label"
            label="Start label"
            value={form.grantLiFiSwapPermissionStartLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionStartLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-slippage-label"
            label="Slippage label"
            value={form.grantLiFiSwapPermissionSlippageLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionSlippageLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-slippage-hint"
            label="Slippage hint"
            value={form.grantLiFiSwapPermissionSlippageHint}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionSlippageHint", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-lifi-diamond-label"
            label="LI.FI diamond label"
            value={form.grantLiFiSwapPermissionLifiDiamondLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionLifiDiamondLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-quote-signer-label"
            label="Quote signer label"
            value={form.grantLiFiSwapPermissionQuoteSignerLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionQuoteSignerLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-output-asset-label"
            label="Output asset label"
            value={form.grantLiFiSwapPermissionOutputAssetLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionOutputAssetLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-output-recipient-label"
            label="Output recipient label"
            value={form.grantLiFiSwapPermissionOutputRecipientLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionOutputRecipientLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-destination-chain-label"
            label="Destination chain label"
            value={form.grantLiFiSwapPermissionDestinationChainLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionDestinationChainLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-memo-label"
            label="Memo label"
            value={form.grantLiFiSwapPermissionMemoLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionMemoLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-memo-placeholder"
            label="Memo placeholder"
            value={form.grantLiFiSwapPermissionMemoPlaceholder}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionMemoPlaceholder", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-invalid-amount-error"
            label="Invalid amount error"
            value={form.grantLiFiSwapPermissionInvalidAmountError}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionInvalidAmountError", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-invalid-duration-error"
            label="Invalid duration error"
            value={form.grantLiFiSwapPermissionInvalidDurationError}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionInvalidDurationError", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-invalid-slippage-error"
            label="Invalid slippage error"
            value={form.grantLiFiSwapPermissionInvalidSlippageError}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionInvalidSlippageError", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-reject-label"
            label="Reject label"
            value={form.grantLiFiSwapPermissionRejectLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionRejectLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-next-label"
            label="Next label"
            value={form.grantLiFiSwapPermissionNextLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionNextLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-swap-permission-grant-label"
            label="Grant label"
            value={form.grantLiFiSwapPermissionGrantLabel}
            onChange={(value) =>
              patch("grantLiFiSwapPermissionGrantLabel", value)
            }
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="grant-li-fi-approve-permission">
        <AccordionTrigger>LI.FI approve permission</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="grant-li-fi-approve-permission-title"
            label="Title"
            value={form.grantLiFiApprovePermissionTitle}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionTitle", value)
            }
          />
          <BodyField
            id="grant-li-fi-approve-permission-body"
            label="Body"
            value={form.grantLiFiApprovePermissionBody}
            onChange={(value) => patch("grantLiFiApprovePermissionBody", value)}
          />
          <TextField
            id="grant-li-fi-approve-permission-permission-kind-label"
            label="Permission kind label"
            value={form.grantLiFiApprovePermissionPermissionKindLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionPermissionKindLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-view-on-explorer-label"
            label="View on explorer label"
            value={form.grantLiFiApprovePermissionViewOnExplorerLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionViewOnExplorerLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-host-label"
            label="Host label"
            value={form.grantLiFiApprovePermissionHostLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionHostLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-to-label"
            label="To label"
            value={form.grantLiFiApprovePermissionToLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionToLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-chain-label"
            label="Chain label"
            value={form.grantLiFiApprovePermissionChainLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionChainLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-permission-type-label"
            label="Permission type label"
            value={form.grantLiFiApprovePermissionPermissionTypeLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionPermissionTypeLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-token-label"
            label="Token label"
            value={form.grantLiFiApprovePermissionTokenLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionTokenLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-spender-label"
            label="Spender label"
            value={form.grantLiFiApprovePermissionSpenderLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionSpenderLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-memo-label"
            label="Memo label"
            value={form.grantLiFiApprovePermissionMemoLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionMemoLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-memo-placeholder"
            label="Memo placeholder"
            value={form.grantLiFiApprovePermissionMemoPlaceholder}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionMemoPlaceholder", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-reject-label"
            label="Reject label"
            value={form.grantLiFiApprovePermissionRejectLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionRejectLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-next-label"
            label="Next label"
            value={form.grantLiFiApprovePermissionNextLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionNextLabel", value)
            }
          />
          <TextField
            id="grant-li-fi-approve-permission-grant-label"
            label="Grant label"
            value={form.grantLiFiApprovePermissionGrantLabel}
            onChange={(value) =>
              patch("grantLiFiApprovePermissionGrantLabel", value)
            }
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="bitcoin">
        <AccordionTrigger>Bitcoin</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="bitcoin-asset-name"
            label="Asset name"
            value={form.bitcoinAssetName}
            onChange={(value) => patch("bitcoinAssetName", value)}
          />
          <TextField
            id="bitcoin-asset-symbol"
            label="Asset symbol"
            value={form.bitcoinAssetSymbol}
            onChange={(value) => patch("bitcoinAssetSymbol", value)}
          />
          <TextField
            id="bitcoin-loading-body"
            label="Loading body"
            value={form.bitcoinLoadingBody}
            onChange={(value) => patch("bitcoinLoadingBody", value)}
          />
          <TextField
            id="bitcoin-load-failed-error"
            label="Load failed error"
            value={form.bitcoinLoadFailedError}
            onChange={(value) => patch("bitcoinLoadFailedError", value)}
          />
          <TextField
            id="bitcoin-recipient-placeholder"
            label="Recipient placeholder"
            value={form.bitcoinRecipientPlaceholder}
            onChange={(value) => patch("bitcoinRecipientPlaceholder", value)}
          />
          <TextField
            id="bitcoin-invalid-address-error"
            label="Invalid address error"
            value={form.bitcoinInvalidAddressError}
            onChange={(value) => patch("bitcoinInvalidAddressError", value)}
          />
          <TextField
            id="bitcoin-unconfirmed-label"
            label="Unconfirmed label"
            value={form.bitcoinUnconfirmedLabel}
            onChange={(value) => patch("bitcoinUnconfirmedLabel", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="solana">
        <AccordionTrigger>Solana</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="solana-asset-name"
            label="Asset name"
            value={form.solanaAssetName}
            onChange={(value) => patch("solanaAssetName", value)}
          />
          <TextField
            id="solana-asset-symbol"
            label="Asset symbol"
            value={form.solanaAssetSymbol}
            onChange={(value) => patch("solanaAssetSymbol", value)}
          />
          <TextField
            id="solana-loading-body"
            label="Loading body"
            value={form.solanaLoadingBody}
            onChange={(value) => patch("solanaLoadingBody", value)}
          />
          <TextField
            id="solana-load-failed-error"
            label="Load failed error"
            value={form.solanaLoadFailedError}
            onChange={(value) => patch("solanaLoadFailedError", value)}
          />
          <TextField
            id="solana-recipient-placeholder"
            label="Recipient placeholder"
            value={form.solanaRecipientPlaceholder}
            onChange={(value) => patch("solanaRecipientPlaceholder", value)}
          />
          <TextField
            id="solana-invalid-address-error"
            label="Invalid address error"
            value={form.solanaInvalidAddressError}
            onChange={(value) => patch("solanaInvalidAddressError", value)}
          />
          <BodyField
            id="solana-receive-token-note"
            label="Receive token note"
            value={form.solanaReceiveTokenNote}
            onChange={(value) => patch("solanaReceiveTokenNote", value)}
          />
          <TextField
            id="solana-add-asset-title"
            label="Add asset title"
            value={form.solanaAddAssetTitle}
            onChange={(value) => patch("solanaAddAssetTitle", value)}
          />
          <BodyField
            id="solana-add-asset-body"
            label="Add asset body"
            value={form.solanaAddAssetBody}
            onChange={(value) => patch("solanaAddAssetBody", value)}
          />
          <TextField
            id="solana-add-asset-rent-warning"
            label="Add asset rent warning"
            value={form.solanaAddAssetRentWarning}
            onChange={(value) => patch("solanaAddAssetRentWarning", value)}
          />
          <TextField
            id="solana-mint-address-label"
            label="Mint address label"
            value={form.solanaMintAddressLabel}
            onChange={(value) => patch("solanaMintAddressLabel", value)}
          />
          <TextField
            id="solana-mint-address-placeholder"
            label="Mint address placeholder"
            value={form.solanaMintAddressPlaceholder}
            onChange={(value) => patch("solanaMintAddressPlaceholder", value)}
          />
          <TextField
            id="solana-invalid-mint-error"
            label="Invalid mint error"
            value={form.solanaInvalidMintError}
            onChange={(value) => patch("solanaInvalidMintError", value)}
          />
          <TextField
            id="solana-add-asset-cancel-label"
            label="Add asset cancel label"
            value={form.solanaAddAssetCancelLabel}
            onChange={(value) => patch("solanaAddAssetCancelLabel", value)}
          />
          <TextField
            id="solana-add-asset-submit-label"
            label="Add asset submit label"
            value={form.solanaAddAssetSubmitLabel}
            onChange={(value) => patch("solanaAddAssetSubmitLabel", value)}
          />
          <TextField
            id="solana-add-asset-busy-label"
            label="Add asset busy label"
            value={form.solanaAddAssetBusyLabel}
            onChange={(value) => patch("solanaAddAssetBusyLabel", value)}
          />
          <TextField
            id="solana-add-asset-failed-error"
            label="Add asset failed error"
            value={form.solanaAddAssetFailedError}
            onChange={(value) => patch("solanaAddAssetFailedError", value)}
          />
          <TextField
            id="solana-add-asset-insufficient-sol-error"
            label="Add asset insufficient SOL error"
            value={form.solanaAddAssetInsufficientSolError}
            onChange={(value) =>
              patch("solanaAddAssetInsufficientSolError", value)
            }
          />
          <TextField
            id="solana-send-spl-title"
            label="Send SPL title"
            value={form.solanaSendSplTitle}
            onChange={(value) => patch("solanaSendSplTitle", value)}
          />
          <BodyField
            id="solana-create-recipient-ata-warning"
            label="Create recipient token account warning"
            value={form.solanaCreateRecipientAtaWarning}
            onChange={(value) =>
              patch("solanaCreateRecipientAtaWarning", value)
            }
          />
          <TextField
            id="solana-insufficient-sol-for-ata-error"
            label="Insufficient SOL for token account error"
            value={form.solanaInsufficientSolForAtaError}
            onChange={(value) =>
              patch("solanaInsufficientSolForAtaError", value)
            }
          />
          <TextField
            id="solana-remove-asset-label"
            label="Remove asset label"
            value={form.solanaRemoveAssetLabel}
            onChange={(value) => patch("solanaRemoveAssetLabel", value)}
          />
          <TextField
            id="solana-close-ata-label"
            label="Close token account label"
            value={form.solanaCloseAtaLabel}
            onChange={(value) => patch("solanaCloseAtaLabel", value)}
          />
          <TextField
            id="solana-close-ata-busy-label"
            label="Close token account busy label"
            value={form.solanaCloseAtaBusyLabel}
            onChange={(value) => patch("solanaCloseAtaBusyLabel", value)}
          />
          <BodyField
            id="solana-close-ata-body"
            label="Close token account body"
            value={form.solanaCloseAtaBody}
            onChange={(value) => patch("solanaCloseAtaBody", value)}
          />
          <BodyField
            id="solana-close-ata-must-empty-error"
            label="Close token account must empty error"
            value={form.solanaCloseAtaMustEmptyError}
            onChange={(value) => patch("solanaCloseAtaMustEmptyError", value)}
          />
          <TextField
            id="solana-close-ata-failed-error"
            label="Close token account failed error"
            value={form.solanaCloseAtaFailedError}
            onChange={(value) => patch("solanaCloseAtaFailedError", value)}
          />
          <TextField
            id="solana-stop-tracking-label"
            label="Stop tracking label"
            value={form.solanaStopTrackingLabel}
            onChange={(value) => patch("solanaStopTrackingLabel", value)}
          />
          <BodyField
            id="solana-stop-tracking-body"
            label="Stop tracking body"
            value={form.solanaStopTrackingBody}
            onChange={(value) => patch("solanaStopTrackingBody", value)}
          />
          <TextField
            id="solana-send-max-label"
            label="Send max label"
            value={form.solanaSendMaxLabel}
            onChange={(value) => patch("solanaSendMaxLabel", value)}
          />
          <BodyField
            id="solana-send-recipient-rent-error"
            label="Send recipient rent error"
            value={form.solanaSendRecipientRentError}
            onChange={(value) => patch("solanaSendRecipientRentError", value)}
          />
          <BodyField
            id="solana-send-sender-rent-error"
            label="Send sender rent error"
            value={form.solanaSendSenderRentError}
            onChange={(value) => patch("solanaSendSenderRentError", value)}
          />
          <TextField
            id="solana-send-requirements-load-error"
            label="Send requirements load error"
            value={form.solanaSendRequirementsLoadError}
            onChange={(value) =>
              patch("solanaSendRequirementsLoadError", value)
            }
          />
          <BodyField
            id="solana-sender-rent-reserve-error"
            label="Sender rent reserve error"
            value={form.solanaSenderRentReserveError}
            onChange={(value) => patch("solanaSenderRentReserveError", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="exportPrivateKey">
        <AccordionTrigger>Export private key</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="export-key-title"
            label="Title"
            value={form.exportPrivateKeyTitle}
            onChange={(value) => patch("exportPrivateKeyTitle", value)}
          />
          <TextField
            id="export-key-continue"
            label="Continue"
            value={form.exportPrivateKeyContinue}
            onChange={(value) => patch("exportPrivateKeyContinue", value)}
          />
          <TextField
            id="export-key-cancel"
            label="Cancel"
            value={form.exportPrivateKeyCancel}
            onChange={(value) => patch("exportPrivateKeyCancel", value)}
          />
          <TextField
            id="export-private-key-close-label"
            label="Close label"
            value={form.exportPrivateKeyCloseLabel}
            onChange={(value) => patch("exportPrivateKeyCloseLabel", value)}
          />
          <TextField
            id="export-private-key-cancelled-error"
            label="Cancelled error"
            value={form.exportPrivateKeyCancelledError}
            onChange={(value) => patch("exportPrivateKeyCancelledError", value)}
          />
          <TextField
            id="export-private-key-failed-error"
            label="Failed error"
            value={form.exportPrivateKeyFailedError}
            onChange={(value) => patch("exportPrivateKeyFailedError", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="importPrivateKey">
        <AccordionTrigger>Import private key</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="import-key-title"
            label="Title"
            value={form.importPrivateKeyTitle}
            onChange={(value) => patch("importPrivateKeyTitle", value)}
          />
          <BodyField
            id="import-key-body"
            label="Body"
            value={form.importPrivateKeyBody}
            onChange={(value) => patch("importPrivateKeyBody", value)}
          />
          <TextField
            id="import-key-continue"
            label="Continue"
            value={form.importPrivateKeyContinue}
            onChange={(value) => patch("importPrivateKeyContinue", value)}
          />
          <TextField
            id="import-key-cancel"
            label="Cancel"
            value={form.importPrivateKeyCancel}
            onChange={(value) => patch("importPrivateKeyCancel", value)}
          />
          <TextField
            id="import-private-key-close-label"
            label="Close label"
            value={form.importPrivateKeyCloseLabel}
            onChange={(value) => patch("importPrivateKeyCloseLabel", value)}
          />
          <TextField
            id="import-private-key-importing-body"
            label="Importing body"
            value={form.importPrivateKeyImportingBody}
            onChange={(value) => patch("importPrivateKeyImportingBody", value)}
          />
          <TextField
            id="import-private-key-cancelled-error"
            label="Cancelled error"
            value={form.importPrivateKeyCancelledError}
            onChange={(value) => patch("importPrivateKeyCancelledError", value)}
          />
          <TextField
            id="import-private-key-invalid-key-error"
            label="Invalid key error"
            value={form.importPrivateKeyInvalidKeyError}
            onChange={(value) =>
              patch("importPrivateKeyInvalidKeyError", value)
            }
          />
          <TextField
            id="import-private-key-failed-error"
            label="Failed error"
            value={form.importPrivateKeyFailedError}
            onChange={(value) => patch("importPrivateKeyFailedError", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="advancedOptions">
        <AccordionTrigger>Advanced options</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="advanced-title"
            label="Title"
            value={form.advancedOptionsTitle}
            onChange={(value) => patch("advancedOptionsTitle", value)}
          />
          <TextField
            id="advanced-menu-label"
            label="Menu label"
            value={form.advancedOptionsMenuLabel}
            onChange={(value) => patch("advancedOptionsMenuLabel", value)}
          />
          <BodyField
            id="advanced-body"
            label="Body"
            value={form.advancedOptionsBody}
            onChange={(value) => patch("advancedOptionsBody", value)}
          />
          <TextField
            id="advanced-change-account"
            label="Change account"
            value={form.advancedOptionsChangeAccountLabel}
            onChange={(value) =>
              patch("advancedOptionsChangeAccountLabel", value)
            }
          />
          <TextField
            id="advanced-options-onboarding-label"
            label="Onboarding label"
            value={form.advancedOptionsOnboardingLabel}
            onChange={(value) => patch("advancedOptionsOnboardingLabel", value)}
          />
          <TextField
            id="advanced-options-export-label"
            label="Export label"
            value={form.advancedOptionsExportLabel}
            onChange={(value) => patch("advancedOptionsExportLabel", value)}
          />
          <TextField
            id="advanced-options-import-label"
            label="Import label"
            value={form.advancedOptionsImportLabel}
            onChange={(value) => patch("advancedOptionsImportLabel", value)}
          />
          <TextField
            id="advanced-options-close-label"
            label="Close label"
            value={form.advancedOptionsCloseLabel}
            onChange={(value) => patch("advancedOptionsCloseLabel", value)}
          />
        </AccordionContent>
      </AccordionItem>
    </>
  );
}
