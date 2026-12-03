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
            onChange={(value) =>
              patch("activateOfflinePermissionsBody", value)
            }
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
            onChange={(value) => patch("paymentFeeSelectTokenPlaceholder", value)}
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
            onChange={(value) => patch("paymentFeeInsufficientTokenError", value)}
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
            onChange={(value) => patch("paymentFeeBlockedDurableNonceNotice", value)}
          />
          <BodyField
            id="payment-fee-blocked-too-large-notice"
            label="Solana: too large notice ({symbol})"
            value={form.paymentFeeBlockedTooLargeNotice}
            onChange={(value) => patch("paymentFeeBlockedTooLargeNotice", value)}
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
        </AccordionContent>
      </AccordionItem>
    </>
  );
}
