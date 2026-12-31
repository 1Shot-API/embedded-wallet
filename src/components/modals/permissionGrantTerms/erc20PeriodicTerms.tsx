import { type IExecutionPermissionRequest } from "@1shotapi/ows-types";
import { useMemo } from "react";
import { formatUnits } from "viem";

import { ERC20_TOKEN_PERIODIC } from "../../../lib/interfaces/business/IDelegationService";
import {
  formatUnixSecondsLabel,
  humanizePeriodDuration,
  parsePeriodDurationSeconds,
  readHostMemoOrJustification,
  readPermissionAmountAtoms,
  readPermissionPeriodDurationText,
  readPermissionStartText,
  resolvePermissionEndUnixSeconds,
} from "../../../lib/utils/delegationDisplay";
import { useStyle } from "../../../style/StyleProvider";
import type { IGrantExecutionPermissionResult } from "../../../wallet/modalTypes";
import { ConsentSummaryRow } from "../../ConsentSummaryRow";
import { SafeAssetImage } from "../../SafeAssetImage";
import { PermissionGrantTermsCard } from "../PermissionGrantConsentLayout";

import { useErc20TokenDisplay } from "./kitScopeTermsShared";

function readTokenAddress(data: Record<string, unknown>): string | null {
  const raw = data.tokenAddress ?? data.token;
  return typeof raw === "string" ? raw : null;
}

export function isErc20PeriodicPermissionValid(
  executionRequest: IExecutionPermissionRequest,
): boolean {
  const permissionData = executionRequest.permission.data as Record<
    string,
    unknown
  >;
  const tokenAddress = readTokenAddress(permissionData);
  const amountAtoms = readPermissionAmountAtoms(permissionData);
  const durationSeconds = parsePeriodDurationSeconds(
    readPermissionPeriodDurationText(permissionData),
  );
  return (
    Boolean(tokenAddress) &&
    amountAtoms !== null &&
    amountAtoms > 0n &&
    durationSeconds !== null
  );
}

export function buildErc20PeriodicGrantResult(
  executionRequest: IExecutionPermissionRequest,
): IGrantExecutionPermissionResult {
  const permissionData = executionRequest.permission.data as Record<
    string,
    unknown
  >;
  return {
    permission: {
      type: ERC20_TOKEN_PERIODIC,
      isAdjustmentAllowed: executionRequest.permission.isAdjustmentAllowed,
      data: permissionData,
    },
    memo: readHostMemoOrJustification(permissionData),
  };
}

export function Erc20PeriodicPermissionTerms({
  executionRequest,
}: {
  executionRequest: IExecutionPermissionRequest;
}) {
  const copy = useStyle().style.copy.grantExecutionPermission;
  const permissionData = executionRequest.permission.data as Record<
    string,
    unknown
  >;
  const tokenAddress = readTokenAddress(permissionData);

  const { tokenSymbol, tokenDecimals, tokenIconUrl } = useErc20TokenDisplay(
    executionRequest.chainId,
    tokenAddress,
  );

  const amountAtoms = readPermissionAmountAtoms(permissionData);
  const durationSeconds = parsePeriodDurationSeconds(
    readPermissionPeriodDurationText(permissionData),
  );
  const startDisplay = formatUnixSecondsLabel(
    readPermissionStartText(permissionData) || undefined,
  );
  const endDisplay = formatUnixSecondsLabel(
    resolvePermissionEndUnixSeconds({
      rules: executionRequest.rules,
      permissionData,
    }) ?? undefined,
  );

  const summaryAmount = useMemo(() => {
    if (amountAtoms === null || amountAtoms <= 0n) return null;
    try {
      return `${formatUnits(amountAtoms, tokenDecimals)} ${tokenSymbol}`;
    } catch {
      return null;
    }
  }, [amountAtoms, tokenDecimals, tokenSymbol]);

  const summaryWindow =
    durationSeconds === null ? "—" : humanizePeriodDuration(durationSeconds);

  return (
    <PermissionGrantTermsCard kindLabel={copy.permissionKindLabel}>
      <ConsentSummaryRow label={copy.amountLabel}>
        {tokenIconUrl ? (
          <SafeAssetImage
            src={tokenIconUrl}
            className="size-5 shrink-0 rounded-full object-cover"
          />
        ) : null}
        <span className="truncate text-sm font-medium">
          {summaryAmount ?? "—"}
        </span>
      </ConsentSummaryRow>
      <ConsentSummaryRow label={copy.transferWindowLabel}>
        <span className="truncate text-sm font-medium">{summaryWindow}</span>
      </ConsentSummaryRow>
      {startDisplay ? (
        <ConsentSummaryRow label={copy.startLabel}>
          <span className="truncate text-sm font-medium">{startDisplay}</span>
        </ConsentSummaryRow>
      ) : null}
      {endDisplay ? (
        <ConsentSummaryRow label={copy.endLabel}>
          <span className="truncate text-sm font-medium">{endDisplay}</span>
        </ConsentSummaryRow>
      ) : null}
    </PermissionGrantTermsCard>
  );
}
