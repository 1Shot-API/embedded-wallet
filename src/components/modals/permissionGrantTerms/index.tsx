import type { IExecutionPermissionRequest } from "@1shotapi/ows-types";

import type { GrantPermissionModalKind } from "../../../wallet/modalTypes";

import { AppendedCaveatTerms } from "./appendedCaveatTerms";
import { Erc20PeriodicPermissionTerms } from "./erc20PeriodicTerms";
import { Erc20StreamingPermissionTerms } from "./erc20StreamingTerms";
import { Erc20TransferPermissionTerms } from "./erc20TransferTerms";
import { Erc721TransferPermissionTerms } from "./erc721TransferTerms";
import { FunctionCallPermissionTerms } from "./functionCallTerms";
import { LiFiApprovePermissionTerms } from "./lifiApproveTerms";
import { LiFiSwapPermissionTerms } from "./lifiSwapTerms";
import { NativePeriodTransferPermissionTerms } from "./nativePeriodTransferTerms";
import { NativeStreamingPermissionTerms } from "./nativeStreamingTerms";
import { NativeTransferPermissionTerms } from "./nativeTransferTerms";
import { OwnershipTransferPermissionTerms } from "./ownershipTransferTerms";

function renderScopeTerms(
  grantKind: GrantPermissionModalKind,
  executionRequest: IExecutionPermissionRequest,
) {
  switch (grantKind) {
    case "grantExecutionPermission":
      return (
        <Erc20PeriodicPermissionTerms executionRequest={executionRequest} />
      );
    case "grantErc20TransferPermission":
      return (
        <Erc20TransferPermissionTerms executionRequest={executionRequest} />
      );
    case "grantErc20StreamingPermission":
      return (
        <Erc20StreamingPermissionTerms executionRequest={executionRequest} />
      );
    case "grantNativeTransferPermission":
      return (
        <NativeTransferPermissionTerms executionRequest={executionRequest} />
      );
    case "grantNativeStreamingPermission":
      return (
        <NativeStreamingPermissionTerms executionRequest={executionRequest} />
      );
    case "grantNativePeriodTransferPermission":
      return (
        <NativePeriodTransferPermissionTerms
          executionRequest={executionRequest}
        />
      );
    case "grantErc721TransferPermission":
      return (
        <Erc721TransferPermissionTerms executionRequest={executionRequest} />
      );
    case "grantOwnershipTransferPermission":
      return (
        <OwnershipTransferPermissionTerms executionRequest={executionRequest} />
      );
    case "grantFunctionCallPermission":
      return (
        <FunctionCallPermissionTerms executionRequest={executionRequest} />
      );
    case "grantLiFiSwapPermission":
      return <LiFiSwapPermissionTerms executionRequest={executionRequest} />;
    case "grantLiFiApprovePermission":
      return <LiFiApprovePermissionTerms executionRequest={executionRequest} />;
    default: {
      const _exhaustive: never = grantKind;
      return _exhaustive;
    }
  }
}

export function PermissionGrantTermsSection({
  grantKind,
  executionRequest,
}: {
  grantKind: GrantPermissionModalKind;
  executionRequest: IExecutionPermissionRequest;
}) {
  const scopeTerms = renderScopeTerms(grantKind, executionRequest);
  const appendedCaveats = executionRequest.rules ?? [];
  return (
    <>
      {scopeTerms}
      {appendedCaveats.map((caveat, index) => (
        <AppendedCaveatTerms
          // Fixed-order list from the request: position is identity, duplicates are valid.
          // react-doctor-disable-next-line react-doctor/no-array-index-as-key
          key={`${caveat.type}:${index}:${JSON.stringify(caveat.data)}`}
          caveat={caveat}
        />
      ))}
    </>
  );
}
