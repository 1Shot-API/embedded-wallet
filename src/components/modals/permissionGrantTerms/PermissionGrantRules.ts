import type { IExecutionPermissionRequest } from "@1shotapi/ows-types";

import {
  parseLiFiApproveData,
  parseLiFiSwapData,
} from "../../../lib/implementations/business/DelegationService";
import { validateKitScopeRequest } from "../../../lib/implementations/business/kitScopePermissions";
import {
  ERC20_STREAMING,
  ERC20_TOKEN_PERIODIC,
  ERC20_TRANSFER_AMOUNT,
  ERC721_TRANSFER,
  type ExecutionPermissionType,
  FUNCTION_CALL,
  LIFI_SWAP_APPROVE,
  LIFI_SWAP_PERIODIC,
  NATIVE_PERIOD_TRANSFER,
  NATIVE_STREAMING,
  NATIVE_TRANSFER_AMOUNT,
  OWNERSHIP_TRANSFER,
} from "../../../lib/interfaces/business/IDelegationService";
import {
  parsePeriodDurationSeconds,
  readHostMemoOrJustification,
  readPermissionAmountAtoms,
  readPermissionPeriodDurationText,
} from "../../../lib/utils/delegationDisplay";
import type {
  GrantPermissionModalKind,
  IGrantExecutionPermissionResult,
} from "../../../wallet/modalTypes";

import { isAppendedCaveatValid } from "./appendedCaveatUtils";

/**
 * Validation and result building for permission grant consent items.
 *
 * Kept apart from the `*PermissionTerms` components so those files export
 * only components (required for Vite Fast Refresh).
 */
export class PermissionGrantRules {
  /** The permission type each grant kind produces. */
  private static readonly permissionTypes: Readonly<
    Record<GrantPermissionModalKind, ExecutionPermissionType>
  > = {
    grantExecutionPermission: ERC20_TOKEN_PERIODIC,
    grantErc20TransferPermission: ERC20_TRANSFER_AMOUNT,
    grantErc20StreamingPermission: ERC20_STREAMING,
    grantNativeTransferPermission: NATIVE_TRANSFER_AMOUNT,
    grantNativeStreamingPermission: NATIVE_STREAMING,
    grantNativePeriodTransferPermission: NATIVE_PERIOD_TRANSFER,
    grantErc721TransferPermission: ERC721_TRANSFER,
    grantOwnershipTransferPermission: OWNERSHIP_TRANSFER,
    grantFunctionCallPermission: FUNCTION_CALL,
    grantLiFiSwapPermission: LIFI_SWAP_PERIODIC,
    grantLiFiApprovePermission: LIFI_SWAP_APPROVE,
  };

  /** True when the request's scope and every host rule are valid. */
  public static isItemValid(
    grantKind: GrantPermissionModalKind,
    executionRequest: IExecutionPermissionRequest,
    defaultSlippageBps: number,
  ): boolean {
    // Host rules[] are validated identically for every permission type.
    return (
      PermissionGrantRules.isScopeValid(
        grantKind,
        executionRequest,
        defaultSlippageBps,
      ) && (executionRequest.rules ?? []).every(isAppendedCaveatValid)
    );
  }

  /** The grant result returned to the host once the user approves. */
  public static buildResult(
    grantKind: GrantPermissionModalKind,
    executionRequest: IExecutionPermissionRequest,
  ): IGrantExecutionPermissionResult {
    const permissionData = executionRequest.permission.data as Record<
      string,
      unknown
    >;
    return {
      permission: {
        type: PermissionGrantRules.permissionTypes[grantKind],
        isAdjustmentAllowed: executionRequest.permission.isAdjustmentAllowed,
        data: permissionData,
      },
      memo: readHostMemoOrJustification(permissionData),
    };
  }

  private static isScopeValid(
    grantKind: GrantPermissionModalKind,
    executionRequest: IExecutionPermissionRequest,
    defaultSlippageBps: number,
  ): boolean {
    const permissionType = PermissionGrantRules.permissionTypes[grantKind];
    const data = executionRequest.permission.data as Record<string, unknown>;
    switch (grantKind) {
      case "grantExecutionPermission":
        return (
          executionRequest.permission.type === permissionType &&
          PermissionGrantRules.isErc20PeriodicDataValid(data)
        );
      case "grantLiFiSwapPermission":
        return (
          executionRequest.permission.type === permissionType &&
          PermissionGrantRules.succeeds(() =>
            parseLiFiSwapData(data, defaultSlippageBps),
          )
        );
      case "grantLiFiApprovePermission":
        return (
          executionRequest.permission.type === permissionType &&
          PermissionGrantRules.succeeds(() => parseLiFiApproveData(data))
        );
      case "grantErc20TransferPermission":
      case "grantErc20StreamingPermission":
      case "grantNativeTransferPermission":
      case "grantNativeStreamingPermission":
      case "grantNativePeriodTransferPermission":
      case "grantErc721TransferPermission":
      case "grantOwnershipTransferPermission":
      case "grantFunctionCallPermission":
        return validateKitScopeRequest(permissionType, data);
      default: {
        const _exhaustive: never = grantKind;
        return _exhaustive;
      }
    }
  }

  private static isErc20PeriodicDataValid(
    data: Record<string, unknown>,
  ): boolean {
    const tokenAddress = data.tokenAddress ?? data.token;
    const amountAtoms = readPermissionAmountAtoms(data);
    const durationSeconds = parsePeriodDurationSeconds(
      readPermissionPeriodDurationText(data),
    );
    return (
      typeof tokenAddress === "string" &&
      tokenAddress !== "" &&
      amountAtoms !== null &&
      amountAtoms > 0n &&
      durationSeconds !== null
    );
  }

  private static succeeds(parse: () => unknown): boolean {
    try {
      parse();
      return true;
    } catch {
      return false;
    }
  }
}
