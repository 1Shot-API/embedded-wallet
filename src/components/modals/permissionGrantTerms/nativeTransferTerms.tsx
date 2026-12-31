import type { IExecutionPermissionRequest } from "@1shotapi/ows-types";
import { useMemo } from "react";

import { useStyle } from "../../../style/StyleProvider";
import { ConsentSummaryRow } from "../../ConsentSummaryRow";
import { PermissionGrantTermsCard } from "../PermissionGrantConsentLayout";

import {
  formatBigIntAmountDisplay,
  readBigIntFromPermissionData,
} from "./kitScopeTermsShared";

export function NativeTransferPermissionTerms({
  executionRequest,
}: {
  executionRequest: IExecutionPermissionRequest;
}) {
  const copy = useStyle().style.copy.grantKitScopeTerms;
  const permissionData = executionRequest.permission.data as Record<
    string,
    unknown
  >;
  const maxAmount = readBigIntFromPermissionData(
    permissionData,
    "maxAmount",
    "amount",
  );
  const summaryMax = useMemo(
    () => formatBigIntAmountDisplay(maxAmount, 18, "ETH"),
    [maxAmount],
  );

  return (
    <PermissionGrantTermsCard kindLabel={copy.nativeTransferKindLabel}>
      <ConsentSummaryRow label={copy.maxAmountLabel}>
        <span className="truncate text-sm font-medium">
          {summaryMax ?? "—"}
        </span>
      </ConsentSummaryRow>
    </PermissionGrantTermsCard>
  );
}
