import { BodyField, TextField } from "./configuratorFields";
import type { IWalletConfiguratorTextTabSectionProps } from "./walletConfiguratorTextTabTypes";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function WalletConfiguratorTextTabCredentialSections({
  form,
  patch,
}: IWalletConfiguratorTextTabSectionProps) {
  return (
    <>
      <AccordionItem value="cred-offer">
        <AccordionTrigger>Credential offer</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="cred-offer-title"
            label="Title"
            value={form.credOfferTitle}
            onChange={(value) => patch("credOfferTitle", value)}
          />
          <BodyField
            id="cred-offer-body"
            label="Body"
            value={form.credOfferBody}
            onChange={(value) => patch("credOfferBody", value)}
          />
          <TextField
            id="cred-offer-accept"
            label="Accept"
            value={form.credOfferAccept}
            onChange={(value) => patch("credOfferAccept", value)}
          />
          <TextField
            id="cred-offer-reject"
            label="Reject"
            value={form.credOfferReject}
            onChange={(value) => patch("credOfferReject", value)}
          />
          <TextField
            id="credential-offer-offered-heading"
            label="Offered heading"
            value={form.credentialOfferOfferedHeading}
            onChange={(value) => patch("credentialOfferOfferedHeading", value)}
          />
          <BodyField
            id="credential-offer-passkey-note"
            label="Passkey note"
            value={form.credentialOfferPasskeyNote}
            onChange={(value) => patch("credentialOfferPasskeyNote", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="cred-present">
        <AccordionTrigger>Credential presentation</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="cred-present-title"
            label="Title"
            value={form.credPresentTitle}
            onChange={(value) => patch("credPresentTitle", value)}
          />
          <BodyField
            id="cred-present-body"
            label="Body"
            value={form.credPresentBody}
            onChange={(value) => patch("credPresentBody", value)}
          />
          <TextField
            id="cred-present-share"
            label="Share"
            value={form.credPresentShare}
            onChange={(value) => patch("credPresentShare", value)}
          />
          <TextField
            id="cred-present-reject"
            label="Reject"
            value={form.credPresentReject}
            onChange={(value) => patch("credPresentReject", value)}
          />
          <TextField
            id="credential-presentation-credential-detail"
            label="Credential detail"
            value={form.credentialPresentationCredentialDetail}
            onChange={(value) =>
              patch("credentialPresentationCredentialDetail", value)
            }
          />
          <TextField
            id="credential-presentation-claims-heading"
            label="Claims heading"
            value={form.credentialPresentationClaimsHeading}
            onChange={(value) =>
              patch("credentialPresentationClaimsHeading", value)
            }
          />
          <BodyField
            id="credential-presentation-passkey-note"
            label="Passkey note"
            value={form.credentialPresentationPasskeyNote}
            onChange={(value) =>
              patch("credentialPresentationPasskeyNote", value)
            }
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="credentials">
        <AccordionTrigger>Credentials tab</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="cred-tab-label"
            label="Tab label"
            value={form.credTabLabel}
            onChange={(value) => patch("credTabLabel", value)}
          />
          <TextField
            id="cred-empty-count"
            label="Empty count"
            value={form.credEmptyCount}
            onChange={(value) => patch("credEmptyCount", value)}
          />
          <TextField
            id="cred-count-label"
            label="Count ({count})"
            value={form.credCountLabel}
            onChange={(value) => patch("credCountLabel", value)}
          />
          <BodyField
            id="cred-empty-body"
            label="Empty body"
            value={form.credEmptyBody}
            onChange={(value) => patch("credEmptyBody", value)}
          />
          <TextField
            id="cred-refresh"
            label="Refresh"
            value={form.credRefresh}
            onChange={(value) => patch("credRefresh", value)}
          />
          <TextField
            id="cred-view"
            label="View"
            value={form.credView}
            onChange={(value) => patch("credView", value)}
          />
          <BodyField
            id="cred-detail-description"
            label="Detail description"
            value={form.credDetailDescription}
            onChange={(value) => patch("credDetailDescription", value)}
          />
          <TextField
            id="cred-claims-heading"
            label="Claims heading"
            value={form.credClaimsHeading}
            onChange={(value) => patch("credClaimsHeading", value)}
          />
          <TextField
            id="cred-close"
            label="Close"
            value={form.credClose}
            onChange={(value) => patch("credClose", value)}
          />
          <TextField
            id="credentials-loading-body"
            label="Loading body"
            value={form.credentialsLoadingBody}
            onChange={(value) => patch("credentialsLoadingBody", value)}
          />
          <TextField
            id="credentials-load-failed-error"
            label="Load failed error"
            value={form.credentialsLoadFailedError}
            onChange={(value) => patch("credentialsLoadFailedError", value)}
          />
          <TextField
            id="credentials-refresh-failed-error"
            label="Refresh failed error"
            value={form.credentialsRefreshFailedError}
            onChange={(value) => patch("credentialsRefreshFailedError", value)}
          />
          <TextField
            id="credentials-not-found-error"
            label="Not found error"
            value={form.credentialsNotFoundError}
            onChange={(value) => patch("credentialsNotFoundError", value)}
          />
          <TextField
            id="credentials-open-failed-error"
            label="Open failed error"
            value={form.credentialsOpenFailedError}
            onChange={(value) => patch("credentialsOpenFailedError", value)}
          />
          <TextField
            id="credentials-type-column"
            label="Type column"
            value={form.credentialsTypeColumn}
            onChange={(value) => patch("credentialsTypeColumn", value)}
          />
          <TextField
            id="credentials-issuer-column"
            label="Issuer column"
            value={form.credentialsIssuerColumn}
            onChange={(value) => patch("credentialsIssuerColumn", value)}
          />
          <TextField
            id="credentials-issued-column"
            label="Issued column"
            value={form.credentialsIssuedColumn}
            onChange={(value) => patch("credentialsIssuedColumn", value)}
          />
          <TextField
            id="credentials-detail-fallback-title"
            label="Detail fallback title"
            value={form.credentialsDetailFallbackTitle}
            onChange={(value) => patch("credentialsDetailFallbackTitle", value)}
          />
          <TextField
            id="credentials-issuer-label"
            label="Issuer label"
            value={form.credentialsIssuerLabel}
            onChange={(value) => patch("credentialsIssuerLabel", value)}
          />
          <TextField
            id="credentials-format-label"
            label="Format label"
            value={form.credentialsFormatLabel}
            onChange={(value) => patch("credentialsFormatLabel", value)}
          />
          <TextField
            id="credentials-issued-label"
            label="Issued label"
            value={form.credentialsIssuedLabel}
            onChange={(value) => patch("credentialsIssuedLabel", value)}
          />
          <TextField
            id="credentials-valid-until-label"
            label="Valid until label"
            value={form.credentialsValidUntilLabel}
            onChange={(value) => patch("credentialsValidUntilLabel", value)}
          />
          <TextField
            id="credentials-id-label"
            label="ID label"
            value={form.credentialsIdLabel}
            onChange={(value) => patch("credentialsIdLabel", value)}
          />
          <TextField
            id="credentials-claims-loading"
            label="Claims loading"
            value={form.credentialsClaimsLoading}
            onChange={(value) => patch("credentialsClaimsLoading", value)}
          />
          <TextField
            id="credentials-claims-empty"
            label="Claims empty"
            value={form.credentialsClaimsEmpty}
            onChange={(value) => patch("credentialsClaimsEmpty", value)}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="delegations">
        <AccordionTrigger>Delegations tab</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <TextField
            id="del-tab-label"
            label="Tab label"
            value={form.delTabLabel}
            onChange={(value) => patch("delTabLabel", value)}
          />
          <TextField
            id="del-empty-count"
            label="Empty count"
            value={form.delEmptyCount}
            onChange={(value) => patch("delEmptyCount", value)}
          />
          <TextField
            id="del-count-label"
            label="Count ({count})"
            value={form.delCountLabel}
            onChange={(value) => patch("delCountLabel", value)}
          />
          <BodyField
            id="del-empty-body"
            label="Empty body"
            value={form.delEmptyBody}
            onChange={(value) => patch("delEmptyBody", value)}
          />
          <TextField
            id="del-refresh"
            label="Refresh"
            value={form.delRefresh}
            onChange={(value) => patch("delRefresh", value)}
          />
          <TextField
            id="del-cancel"
            label="Cancel"
            value={form.delCancel}
            onChange={(value) => patch("delCancel", value)}
          />
          <TextField
            id="del-no-memo"
            label="No memo"
            value={form.delNoMemo}
            onChange={(value) => patch("delNoMemo", value)}
          />
          <TextField
            id="delegations-loading-body"
            label="Loading body"
            value={form.delegationsLoadingBody}
            onChange={(value) => patch("delegationsLoadingBody", value)}
          />
          <TextField
            id="delegations-load-failed-error"
            label="Load failed error"
            value={form.delegationsLoadFailedError}
            onChange={(value) => patch("delegationsLoadFailedError", value)}
          />
          <TextField
            id="delegations-refresh-failed-error"
            label="Refresh failed error"
            value={form.delegationsRefreshFailedError}
            onChange={(value) => patch("delegationsRefreshFailedError", value)}
          />
          <TextField
            id="delegations-cancel-failed-error"
            label="Cancel failed error"
            value={form.delegationsCancelFailedError}
            onChange={(value) => patch("delegationsCancelFailedError", value)}
          />
          <TextField
            id="delegations-not-found-error"
            label="Not found error"
            value={form.delegationsNotFoundError}
            onChange={(value) => patch("delegationsNotFoundError", value)}
          />
          <TextField
            id="delegations-period-summary"
            label="Period summary"
            value={form.delegationsPeriodSummary}
            onChange={(value) => patch("delegationsPeriodSummary", value)}
          />
          <TextField
            id="delegations-permission-summary"
            label="Permission summary"
            value={form.delegationsPermissionSummary}
            onChange={(value) => patch("delegationsPermissionSummary", value)}
          />
          <TextField
            id="delegations-swap-summary"
            label="Swap summary"
            value={form.delegationsSwapSummary}
            onChange={(value) => patch("delegationsSwapSummary", value)}
          />
          <TextField
            id="delegations-approve-summary"
            label="Approve summary"
            value={form.delegationsApproveSummary}
            onChange={(value) => patch("delegationsApproveSummary", value)}
          />
        </AccordionContent>
      </AccordionItem>
    </>
  );
}
