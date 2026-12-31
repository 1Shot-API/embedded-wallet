import type { IExecutionPermissionRequest } from "@1shotapi/ows-types";
import { useMemo } from "react";

import { useStyle } from "../../../style/StyleProvider";
import { ConsentSummaryRow } from "../../ConsentSummaryRow";
import { SafeAssetImage } from "../../SafeAssetImage";
import { PermissionGrantTermsCard } from "../PermissionGrantConsentLayout";

import {
  formatBigIntAmountDisplay,
  readBigIntFromPermissionData,
  readTokenAddressFromData,
  useErc20TokenDisplay,
} from "./kitScopeTermsShared";

export function Erc20TransferPermissionTerms({
  executionRequest,
}: {
  executionRequest: IExecutionPermissionRequest;
}) {
  const copy = useStyle().style.copy.grantKitScopeTerms;
  const permissionData = executionRequest.permission.data as Record<
    string,
    unknown
  >;
  const tokenAddress = readTokenAddressFromData(permissionData);
  const { tokenSymbol, tokenDecimals, tokenIconUrl } = useErc20TokenDisplay(
    executionRequest.chainId,
    tokenAddress,
  );
  const maxAmount = readBigIntFromPermissionData(
    permissionData,
    "maxAmount",
    "amount",
  );
  const summaryMax = useMemo(
    () => formatBigIntAmountDisplay(maxAmount, tokenDecimals, tokenSymbol),
    [maxAmount, tokenDecimals, tokenSymbol],
  );
  const tokenLabel = tokenSymbol;

  return (
    <PermissionGrantTermsCard kindLabel={copy.erc20TransferKindLabel}>
      <ConsentSummaryRow label={copy.tokenLabel}>
        {tokenIconUrl ? (
          <SafeAssetImage
            src={tokenIconUrl}
            className="size-5 shrink-0 rounded-full object-cover"
          />
        ) : null}
        <span className="truncate text-sm font-medium">{tokenLabel}</span>
      </ConsentSummaryRow>
      <ConsentSummaryRow label={copy.maxAmountLabel}>
        <span className="truncate text-sm font-medium">
          {summaryMax ?? "—"}
        </span>
      </ConsentSummaryRow>
    </PermissionGrantTermsCard>
  );
}
