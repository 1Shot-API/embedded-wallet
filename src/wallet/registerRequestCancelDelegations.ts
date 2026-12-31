import {
  HexString,
  HexStringSchema,
  OwsInvalidParamsError,
  OwsUserRejectedError,
  type EVMAccountAddress,
  type EVMChainId,
  type EVMTransactionHash,
} from "@1shotapi/ows-types";
import type { OWSWallet } from "@1shotapi/ows-wallet-utils";
import { z } from "zod";

import type { IDelegationService } from "../lib/interfaces/business/IDelegationService";
import type { IConfigProvider } from "../lib/interfaces/utils/IConfigProvider";
import type { SupportedChain } from "../lib/types/domain";
import type { IStoredDelegation } from "../lib/types/domain/StoredDelegation";
import { loadCachedEvmAddress } from "../storage";

import type { ActiveModal } from "./modalTypes";
import { useWalletSessionStore } from "./sessionStore";
import { withWalletReady, type WalletReadyGate } from "./withWalletReady";

/** Custom RPC — host: `await proxy.rpc("requestCancelDelegations", { permissionContexts })`. */
export const REQUEST_CANCEL_DELEGATIONS_RPC_METHOD = "requestCancelDelegations";

const requestCancelDelegationsParamsSchema = z.strictObject({
  permissionContexts: z.array(HexStringSchema).min(1),
});

export type IRequestCancelDelegationsParams = z.infer<
  typeof requestCancelDelegationsParamsSchema
>;

export type IRequestCancelDelegationsResult = {
  /** Null when the user skipped on-chain cancellation. */
  transactionHashes: EVMTransactionHash[] | null;
};

export type RegisterRequestCancelDelegationsOptions = {
  configProvider: IConfigProvider;
  delegationService: IDelegationService;
  /** Prefer `ensureOnboardedForSigning` — unlock/setup before cancel consent. */
  ensureOnboardedForSigning: WalletReadyGate;
  /**
   * Full vault recover (credentials + delegations). Used when a host
   * permissionContext is missing locally (e.g. granted on another device).
   */
  refreshVaultFromRelayer: () => Promise<void>;
  resolveChain: (chainId: EVMChainId) => SupportedChain | null;
  ask: <T>(
    build: (handlers: {
      id: string;
      resolve: (value: T) => void;
      reject: (error: unknown) => void;
    }) => ActiveModal,
  ) => Promise<T>;
};

/**
 * Register host `requestCancelDelegations` — opens the batch cancel modal for
 * permission contexts previously returned from
 * `wallet_requestExecutionPermissions`. Only delegations granted to the
 * calling host's domain are accepted.
 */
export function registerRequestCancelDelegationsRpc(
  wallet: OWSWallet,
  options: RegisterRequestCancelDelegationsOptions,
): void {
  wallet.registerRpc(
    REQUEST_CANCEL_DELEGATIONS_RPC_METHOD,
    withWalletReady(options.ensureOnboardedForSigning, async (params) => {
      const { permissionContexts } = params as IRequestCancelDelegationsParams;

      const { hostDomain: callerDomain } =
        await options.configProvider.getConfig();
      const callerKey = String(callerDomain).toLowerCase();

      const resolveStored = async (): Promise<{
        storedList: IStoredDelegation[];
        missing: HexString[];
      }> => {
        const storedList: IStoredDelegation[] = [];
        const missing: HexString[] = [];
        const contexts = permissionContexts.map((raw) =>
          HexString(String(raw) as `0x${string}`),
        );
        const found = await Promise.all(
          contexts.map((permissionContext) =>
            options.delegationService.findByPermissionContext(
              permissionContext,
            ),
          ),
        );
        found.forEach((stored, index) => {
          if (stored) {
            storedList.push(stored);
          } else {
            missing.push(contexts[index]!);
          }
        });
        return { storedList, missing };
      };

      let { storedList, missing } = await resolveStored();
      if (missing.length > 0) {
        // Cross-device grants may only exist on the relayer until recover.
        await options.refreshVaultFromRelayer();
        ({ storedList, missing } = await resolveStored());
      }
      if (missing.length > 0) {
        throw new OwsInvalidParamsError(
          "Unknown permissionContext — grant must exist in this wallet vault",
        );
      }

      for (const stored of storedList) {
        if (String(stored.hostDomain).toLowerCase() !== callerKey) {
          throw new OwsInvalidParamsError(
            "Cannot cancel a permission granted to a different host",
          );
        }
      }

      for (const stored of storedList) {
        const chain = options.resolveChain(stored.chainId);
        if (!chain?.useRelayer) {
          throw new OwsInvalidParamsError(
            `Chain ${stored.chainId} does not support canceling permissions`,
          );
        }
      }

      const owner =
        useWalletSessionStore.getState().evmAddress || loadCachedEvmAddress();
      if (!owner) {
        throw new OwsInvalidParamsError(
          "Wallet address is required to cancel a permission",
        );
      }

      const items = await Promise.all(
        storedList.map(async (stored) => {
          const chain = options.resolveChain(stored.chainId)!;
          const work = await options.delegationService.buildCancelWork({
            chainId: stored.chainId,
            stored,
          });
          return {
            memo: stored.memo,
            chainName: chain.label,
            chainId: stored.chainId,
            work,
          };
        }),
      );

      // Only open the wallet display once the request has been resolved.
      // react-doctor-disable-next-line react-doctor/server-sequential-independent-await
      const display = await wallet.requestDisplay();
      try {
        const transactionHashes = await options.ask<
          EVMTransactionHash[] | null
        >(({ id, resolve, reject }) => ({
          id,
          kind: "cancelDelegation",
          request: {
            domain: String(callerDomain),
            ownerAddress: owner as EVMAccountAddress,
            items,
            allowSkipOnchain: true,
          },
          execute: async (payment, ui) => {
            const batch = await options.delegationService.cancelDelegations({
              items: storedList.map((stored) => ({
                chainId: stored.chainId,
                stored,
              })),
              paymentToken: payment.paymentToken,
              feeAtoms: payment.feeAtoms,
              paymentChainId: payment.paymentChainId,
              ...ui,
            });
            return batch.results.map((r) => r.transactionHash);
          },
          executeLocal: async () => {
            await options.delegationService.removeStoredDelegations(storedList);
          },
          resolve,
          reject,
        }));

        return {
          transactionHashes,
        } satisfies IRequestCancelDelegationsResult;
      } catch (error: unknown) {
        if (
          error instanceof OwsUserRejectedError ||
          (error instanceof Error && /reject/i.test(error.message))
        ) {
          throw error instanceof OwsUserRejectedError
            ? error
            : new OwsUserRejectedError("User rejected canceling permissions");
        }
        throw error;
      } finally {
        await display.hide();
      }
    }),
    requestCancelDelegationsParamsSchema,
  );
}
