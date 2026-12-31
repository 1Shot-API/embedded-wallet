import type { IExecutionPermissionRequest } from "@1shotapi/ows-types";

import type { GrantPermissionModalKind } from "../../../wallet/modalTypes";
import { useWallet } from "../../../wallet/WalletProvider";

import { PermissionGrantRules } from "./PermissionGrantRules";

/** True when every item in a grant consent batch is valid. */
export function usePermissionBatchAllValid(
  items: ReadonlyArray<{
    grantKind: GrantPermissionModalKind;
    request: IExecutionPermissionRequest;
  }>,
): boolean {
  const { liFiUtils } = useWallet();
  return items.every((item) =>
    PermissionGrantRules.isItemValid(
      item.grantKind,
      item.request,
      liFiUtils.defaultSlippageBps,
    ),
  );
}
