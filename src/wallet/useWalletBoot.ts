import {
  DemoWalletAttestationProvider,
  FetchUtils,
  HttpOid4vciClient,
  HttpOid4vpClient,
  ParseUtils,
} from "@1shotapi/ows-oid4";
import {
  OWSSigner,
  type PersonalSignApprovalRequest,
  type SendTransactionApprovalRequest,
  type SignTypedDataApprovalRequest,
} from "@1shotapi/ows-signer-utils";
import {
  ChainUtils,
  EVMAccountAddress,
  EVMContractAddress,
  OwsInvalidParamsError,
  OwsUserRejectedError,
  type CredentialOfferApprovalRequest,
  type CredentialPresentationApprovalRequest,
  type EVMChainId,
  type EVMTransactionHash,
} from "@1shotapi/ows-types";
import {
  OWSWallet,
  RpcHelper,
  type IBlockchainProvider,
} from "@1shotapi/ows-wallet-utils";
import { useEffect, type RefObject } from "react";

import { DEMO_HOLDER_PRIVATE_JWK } from "../demo/demo-keys";
import { InMemoryIssuerTrustRegistry } from "../demo/in-memory-trust-registry";
import { grantKindForPermissionType } from "../lib/implementations/business/kitScopePermissions";
import type { CachedRelayerVaultRepository } from "../lib/implementations/data/CachedRelayerVaultRepository";
import { DEFAULT_CHAIN_ID } from "../lib/implementations/data/HardcodedChainRepository";
import {
  analyticsErrorCode,
  isAnalyticsCancelled,
  runWithAnalytics,
} from "../lib/implementations/utils";
import { SIWEUtils } from "../lib/implementations/utils/SIWEUtils";
import type {
  IClearSigningService,
  IDelegationService,
  IBitcoinService,
  ISolanaRelayService,
  ISolanaService,
  ITransactionService,
} from "../lib/interfaces/business";
import {
  LIFI_SWAP_APPROVE,
  LIFI_SWAP_PERIODIC,
} from "../lib/interfaces/business/IDelegationService";
import type { ICCTPUtils } from "../lib/interfaces/business/utils/ICCTPUtils";
import type { ILiFiUtils } from "../lib/interfaces/business/utils/ILiFiUtils";
import type { IPaymentTokenUtils } from "../lib/interfaces/business/utils/IPaymentTokenUtils";
import type {
  IChainRepository,
  IKnownAssetRepository,
  IOneshotRelayerRepository,
  ISolanaRpc,
  ITrackedAssetRepository,
} from "../lib/interfaces/data";
import type {
  IConfigProvider,
  IEventBus,
  IOWSProvider,
  ISIWEUtils,
  ITransactionUtils,
} from "../lib/interfaces/utils";
import type { IHostOriginProvider } from "../lib/interfaces/utils/IHostOriginProvider";
import type { SupportedChain } from "../lib/types/domain";
import { EAssetType } from "../lib/types/enum/EAssetType";
import {
  DelegationCancelAbortedEvent,
  DelegationCancelledEvent,
  DelegationCancelFailedEvent,
  DelegationCreateCancelledEvent,
  DelegationCreatedEvent,
  DelegationCreateFailedEvent,
  PersonalSignCancelledEvent,
  PersonalSignEvent,
  PersonalSignFailedEvent,
  TransactionSubmitCancelledEvent,
  TransactionSubmittedEvent,
  TransactionSubmitFailedEvent,
  TypedSignCancelledEvent,
  TypedSignEvent,
  TypedSignFailedEvent,
} from "../lib/types/events/productEvents";
import type { TokenAmount } from "../lib/types/primitives";
import { isEmptyCalldata } from "../lib/utils/emptyCalldata";
import {
  registerAccountConnect,
  type AccountConnectStorage,
} from "../ows/registerAccountConnect";
import { registerApprovalSigning } from "../ows/registerApprovalSigning";
import { registerBitcoinProvider } from "../ows/registerBitcoinProvider";
import { registerCredentialsProvider } from "../ows/registerCredentialsProvider";
import { registerSolanaProvider } from "../ows/registerSolanaProvider";
import { loadCachedEvmAddress, loadCredentialId } from "../storage";
import { registerConfigureRpc } from "../style/registerConfigure";
import { styleController } from "../style/styleController";

import { hydrateBitcoinAddressesFromCachedSecp } from "./hydrateBitcoinAddresses";
import {
  type GrantPermissionModalKind,
  type ActiveModal,
  type IGrantExecutionPermissionResult,
  type IRelayerConfirmSendResult,
} from "./modalTypes";
import { pushModal } from "./pushModal";
import { registerAddAssetRpc } from "./registerAddAsset";
import { registerBridgeRpc } from "./registerBridge";
import {
  type IPasskeyRegistrationResult,
  registerCreateAccountRpc,
} from "./registerCreateAccount";
import { registerFocusModeRpc } from "./registerFocusMode";
import { registerGetBitcoinBalanceRpc } from "./registerGetBitcoinBalance";
import { registerGetUpgradedRpc } from "./registerGetUpgraded";
import { registerOnrampRpc } from "./registerOnramp";
import { registerRequestCancelDelegationsRpc } from "./registerRequestCancelDelegations";
import { registerSwitchChainRpc } from "./registerSwitchChain";
import { registerWalletCalls } from "./registerWalletCalls";
import { useWalletSessionStore } from "./sessionStore";
import { wrapSignerWithCeremonyCopy } from "./wrapSignerWithCeremonyCopy";
import { wrapSignerWithVaultDecrypt } from "./wrapSignerWithVaultDecrypt";

function analyticsAccountAddress(
  fallback?: EVMAccountAddress,
): EVMAccountAddress {
  return (
    fallback ??
    (useWalletSessionStore.getState().evmAddress ||
      loadCachedEvmAddress() ||
      EVMAccountAddress("0x0"))
  );
}

function analyticsMethodId(data: string | null | undefined): string | null {
  if (!data || data.length < 10) {
    return null;
  }
  return data.slice(0, 10);
}

function createDeferredSigner(
  awaitSigner: () => Promise<OWSSigner>,
): OWSSigner {
  let instance: OWSSigner | undefined;
  let loadError: unknown;
  void awaitSigner()
    .then((signer) => {
      instance = signer;
    })
    .catch((error: unknown) => {
      loadError = error;
      console.error(
        "[oneshot-wallet] deferred Signing Layer load failed",
        error,
      );
    });
  return new Proxy({} as OWSSigner, {
    get(_target, property) {
      if (property === "then") {
        return undefined;
      }
      if (!instance) {
        if (loadError !== undefined) {
          throw loadError instanceof Error
            ? loadError
            : new Error(`Signing Layer failed to load: ${String(loadError)}`);
        }
        throw new Error(
          "Signing Layer not ready — await ensureReady() before using the signer",
        );
      }
      const value = Reflect.get(instance, property, instance);
      return typeof value === "function"
        ? (value as (...args: unknown[]) => unknown).bind(instance)
        : value;
    },
  });
}

function requireRelayerConfirmPayment(confirmed: {
  paymentToken?: EVMContractAddress;
  feeAtoms?: TokenAmount;
  paymentChainId?: EVMChainId;
}): IRelayerConfirmSendResult {
  if (!confirmed.paymentToken || confirmed.feeAtoms === undefined) {
    throw new OwsInvalidParamsError(
      "Select a relayer payment token and fee before confirming the transaction",
    );
  }
  if (!confirmed.paymentChainId) {
    throw new OwsInvalidParamsError(
      "Missing paymentChainId from the fee quote",
    );
  }
  return {
    paymentToken: confirmed.paymentToken,
    feeAtoms: confirmed.feeAtoms,
    paymentChainId: confirmed.paymentChainId,
  };
}

export interface IUseWalletBootParams {
  signerContainerRef: RefObject<HTMLDivElement | null>;
  walletRef: RefObject<OWSWallet | null>;
  signerRef: RefObject<OWSSigner | null>;
  rpcHelperRef: RefObject<RpcHelper | null>;
  awaitSignerRef: RefObject<(() => Promise<OWSSigner>) | null>;
  ensureReadyRef: RefObject<() => Promise<void>>;
  ensureReady: () => Promise<void>;
  ensureOnboardedForSigning: () => Promise<void>;
  onSigningAuthenticated: () => Promise<void>;
  createNewWallet: (accountName: string) => Promise<void>;
  createNewWalletFromUi: () => Promise<void>;
  createPasskeyRegistrationOnly: (
    accountName?: string,
  ) => Promise<IPasskeyRegistrationResult>;
  resolveChain: (chainId: EVMChainId) => SupportedChain | null;
  owsProvider: IOWSProvider;
  chainRepository: IChainRepository;
  knownAssetRepository: IKnownAssetRepository;
  trackedAssetRepository: ITrackedAssetRepository;
  transactionService: ITransactionService;
  bitcoinService: IBitcoinService;
  solanaService: ISolanaService;
  solanaRelayService: ISolanaRelayService;
  solanaRpc: ISolanaRpc;
  paymentTokenUtils: IPaymentTokenUtils;
  delegationService: IDelegationService;
  transactionUtils: ITransactionUtils;
  cctpUtils: ICCTPUtils;
  liFiUtils: ILiFiUtils;
  credentialRepository: CachedRelayerVaultRepository;
  walletStorage: AccountConnectStorage;
  eventBus: IEventBus;
  configProvider: IConfigProvider;
  hostOriginProvider: IHostOriginProvider;
  blockchain: IBlockchainProvider;
  relayerRepository: IOneshotRelayerRepository;
  clearSigningService: IClearSigningService;
}

const siweUtils: ISIWEUtils = new SIWEUtils();

export function useWalletBoot({
  signerContainerRef,
  walletRef,
  signerRef,
  rpcHelperRef,
  awaitSignerRef,
  ensureReadyRef: _ensureReadyRef,
  ensureReady,
  ensureOnboardedForSigning,
  onSigningAuthenticated,
  createNewWallet,
  createNewWalletFromUi,
  createPasskeyRegistrationOnly,
  resolveChain,
  owsProvider,
  chainRepository,
  knownAssetRepository,
  trackedAssetRepository,
  transactionService,
  bitcoinService,
  solanaService,
  solanaRelayService,
  solanaRpc,
  paymentTokenUtils,
  delegationService,
  transactionUtils,
  cctpUtils,
  liFiUtils,
  credentialRepository,
  walletStorage,
  eventBus,
  configProvider,
  hostOriginProvider,
  blockchain,
  relayerRepository,
  clearSigningService,
}: IUseWalletBootParams): void {
  useEffect(() => {
    let cancelled = false;
    let chainEvents: RpcHelper["events"] | undefined;
    const onChainChanged = (next: EVMChainId) => {
      useWalletSessionStore.getState().setChainId(next);
      walletRef.current?.providerEvents.emit("chainChanged", next);
    };
    const session = useWalletSessionStore.getState();

    const issuerTrust = new InMemoryIssuerTrustRegistry();
    const fetchUtils = new FetchUtils();
    const parseUtils = new ParseUtils();
    const oid4vci = new HttpOid4vciClient(fetchUtils, parseUtils);
    const oid4vp = new HttpOid4vpClient(fetchUtils);
    const attestationProvider = new DemoWalletAttestationProvider({
      privateJwk: DEMO_HOLDER_PRIVATE_JWK,
      issuer: "ows-demo-wallet",
    });

    async function boot(): Promise<void> {
      await Promise.resolve();
      const container = signerContainerRef.current;
      if (!container) {
        throw new Error("#signer-container not mounted");
      }

      const signerUrl = new URL("/signer/", window.location.origin).href;
      const signerPromise = OWSSigner.create(container, signerUrl, {
        hidden: true,
        credentialId: loadCredentialId(),
        onCeremonyPanel: (open) => {
          useWalletSessionStore.getState().setSignerCeremonyOpen(open);
        },
      });
      let wrappedSigner: OWSSigner | null = null;
      const awaitSigner = async (): Promise<OWSSigner> => {
        // Wrap once — re-wrapping nests vault-decrypt / ceremony handlers and
        // can leave pendingEncrypted uncleared after piggyback decrypt.
        if (wrappedSigner) {
          return wrappedSigner;
        }
        const loaded = wrapSignerWithVaultDecrypt(
          wrapSignerWithCeremonyCopy(await signerPromise),
          credentialRepository,
        );
        wrappedSigner = loaded;
        signerRef.current = loaded;
        owsProvider.setSigner(loaded);
        return loaded;
      };
      awaitSignerRef.current = awaitSigner;
      const signer = createDeferredSigner(awaitSigner);

      const wallet = OWSWallet.prepare({ debug: true });
      walletRef.current = wallet;
      owsProvider.setWallet(wallet);

      const ask = <T>(
        build: (handlers: {
          id: string;
          resolve: (value: T) => void;
          reject: (error: unknown) => void;
        }) => ActiveModal,
      ) => pushModal(build);

      registerConfigureRpc(wallet, chainRepository);

      const warmVaultFromRelayer = async (): Promise<void> => {
        try {
          await credentialRepository.refreshFromRelayer();
          const listed = await credentialRepository.list();
          useWalletSessionStore.getState().setCredentialCount(listed.length);
        } catch (error: unknown) {
          console.warn(
            "[credentials] recover after connect failed (passkey may be unregistered)",
            error,
          );
        }
      };

      registerAccountConnect(wallet, signer, {
        storage: walletStorage,
        ensureReady,
        warmVaultFromRelayer,
        requestConnectApproval: () =>
          ask<boolean>(({ id, resolve }) => ({
            id,
            kind: "connect",
            resolve,
          })),
        getChainId: () => {
          const id = useWalletSessionStore.getState().chainId;
          if (ChainUtils.isBitcoinChainId(id)) {
            return DEFAULT_CHAIN_ID;
          }
          return id;
        },
      });

      registerBitcoinProvider(wallet, {
        owsProvider,
        ensureReady,
        bitcoinService,
        ask,
      });

      registerSolanaProvider(wallet, {
        owsProvider,
        ensureReady,
        ensureOnboardedForSigning,
        configProvider,
        solanaRpc,
        solanaService,
        solanaRelayService,
        eventBus,
        emitAnalytics: (event) => eventBus.emitAnalytics(event),
        ask,
      });

      const catalog = chainRepository.getCatalog();
      const defaultChainId = DEFAULT_CHAIN_ID;
      const rpcHelper = new RpcHelper(
        new Map(
          catalog
            .filter((chain) => ChainUtils.isEVMChainId(chain.chainId))
            .map((chain) => [
              chain.chainId as typeof defaultChainId,
              chain.rpcUrl,
            ]),
        ),
        wallet,
        signer,
        {
          defaultChainId,
          onChainChanged,
          executionPermissions: {
            requestExecutionPermissions: async (requests) => {
              await ensureOnboardedForSigning();
              const wallet = await owsProvider.getWallet();
              const display = await wallet.requestDisplay();
              try {
                if (requests.length === 0) {
                  return [];
                }

                const prepared = requests.map((request) => {
                  const permissionType = request.permission.type;
                  const isLiFiSwap = permissionType === LIFI_SWAP_PERIODIC;
                  const isLiFiApprove = permissionType === LIFI_SWAP_APPROVE;
                  const kitGrantKind =
                    grantKindForPermissionType(permissionType);
                  const chain = resolveChain(request.chainId);
                  if (
                    !chain?.useRelayer ||
                    !ChainUtils.isEVMChainId(chain.chainId)
                  ) {
                    throw new OwsInvalidParamsError(
                      `Chain ${request.chainId} does not support execution permissions`,
                    );
                  }
                  if (
                    (isLiFiSwap || isLiFiApprove) &&
                    liFiUtils.resolveSwapEnforcer(request.chainId) === null
                  ) {
                    throw new OwsInvalidParamsError(
                      `LiFi swap permissions are not supported on chain ${request.chainId}`,
                    );
                  }
                  let grantKind: GrantPermissionModalKind;
                  if (isLiFiSwap) {
                    grantKind = "grantLiFiSwapPermission";
                  } else if (isLiFiApprove) {
                    grantKind = "grantLiFiApprovePermission";
                  } else if (kitGrantKind) {
                    grantKind = kitGrantKind;
                  } else {
                    throw new OwsInvalidParamsError(
                      `Unsupported execution permission type: ${permissionType}`,
                    );
                  }
                  return { request, chain, grantKind };
                });

                const domain = transactionUtils.resolveHostDomain();
                const { hostDomain } = await configProvider.getConfig();
                const signStartedBatch = performance.now();
                const account = analyticsAccountAddress();

                const owner =
                  useWalletSessionStore.getState().evmAddress ||
                  loadCachedEvmAddress();
                if (!owner) {
                  throw new OwsInvalidParamsError(
                    "Wallet address is required to grant execution permissions",
                  );
                }

                const requestedChainIds = [
                  ...new Map(
                    prepared.map(
                      ({ request }) =>
                        [request.chainId, request.chainId] as const,
                    ),
                  ).values(),
                ];

                // Upgrade check is for grant/requested chains only. Arc is
                // considered as a payment fallback inside PaymentTokenUtils —
                // if the fee lands on Arc, we append it below when needed.
                const upgradeChecks = await Promise.all(
                  requestedChainIds.map(async (chainId) => ({
                    chainId,
                    needsUpgrade: await transactionService.needsWalletUpgrade(
                      chainId,
                      owner,
                    ),
                  })),
                );
                const upgradeChainIds = upgradeChecks
                  .filter((row) => row.needsUpgrade)
                  .map((row) => row.chainId);

                if (upgradeChainIds.length > 0) {
                  const payment = await paymentTokenUtils.resolvePayment(
                    owner,
                    upgradeChainIds,
                  );
                  if (!payment) {
                    throw new OwsInvalidParamsError(
                      styleController.get().copy.activateOfflinePermissions
                        .noUsdcError,
                    );
                  }

                  // Payment chain must be upgraded too (fee ExactCalldata).
                  if (
                    !upgradeChainIds.some((id) => id === payment.paymentChainId)
                  ) {
                    const paymentNeedsUpgrade =
                      await transactionService.needsWalletUpgrade(
                        payment.paymentChainId,
                        owner,
                      );
                    if (paymentNeedsUpgrade) {
                      upgradeChainIds.push(payment.paymentChainId);
                    }
                  }

                  const upgradeChains = upgradeChainIds.map((chainId) => {
                    const preparedItem = prepared.find(
                      (item) => item.request.chainId === chainId,
                    );
                    return {
                      chainId,
                      chainName:
                        preparedItem?.chain.label ??
                        resolveChain(chainId)?.label ??
                        String(chainId),
                    };
                  });

                  try {
                    await ask<EVMTransactionHash>(
                      ({ id, resolve, reject }) => ({
                        id,
                        kind: "activateOfflinePermissions",
                        request: {
                          domain,
                          ownerAddress: owner,
                          upgradeChains,
                          payment,
                        },
                        execute: async (
                          confirmPayment: IRelayerConfirmSendResult,
                          ui,
                        ) => {
                          const results =
                            await transactionService.activateDelegations({
                              upgradeChainIds,
                              payment,
                              feeAtoms: confirmPayment.feeAtoms,
                              ...ui,
                            });
                          const last = results[results.length - 1];
                          if (!last) {
                            throw new Error(
                              "Activation returned no transaction results",
                            );
                          }
                          return last.transactionHash;
                        },
                        resolve,
                        reject,
                      }),
                    );
                  } catch (error: unknown) {
                    const durationMs = Math.round(
                      performance.now() - signStartedBatch,
                    );
                    const chainId = upgradeChainIds[0] ?? requestedChainIds[0]!;
                    if (isAnalyticsCancelled(error)) {
                      eventBus.emitAnalytics(
                        new DelegationCreateCancelledEvent(
                          hostDomain,
                          account,
                          chainId,
                          durationMs,
                        ),
                      );
                    } else {
                      eventBus.emitAnalytics(
                        new DelegationCreateFailedEvent(
                          hostDomain,
                          account,
                          chainId,
                          analyticsErrorCode(error),
                          durationMs,
                        ),
                      );
                    }
                    throw error;
                  }
                }

                let approvedResults: IGrantExecutionPermissionResult[];
                try {
                  approvedResults = await ask<
                    IGrantExecutionPermissionResult[]
                  >(({ id, resolve, reject }) => ({
                    id,
                    kind: "grantExecutionPermissions",
                    request: {
                      domain,
                      items: prepared.map(({ request, chain, grantKind }) => ({
                        request,
                        chainName: chain.label,
                        grantKind,
                      })),
                    },
                    resolve,
                    reject,
                  }));
                } catch (error: unknown) {
                  const durationMs = Math.round(
                    performance.now() - signStartedBatch,
                  );
                  const chainId =
                    prepared[0]?.request.chainId ?? requests[0]!.chainId;
                  if (isAnalyticsCancelled(error)) {
                    eventBus.emitAnalytics(
                      new DelegationCreateCancelledEvent(
                        hostDomain,
                        account,
                        chainId,
                        durationMs,
                      ),
                    );
                  } else {
                    eventBus.emitAnalytics(
                      new DelegationCreateFailedEvent(
                        hostDomain,
                        account,
                        chainId,
                        analyticsErrorCode(error),
                        durationMs,
                      ),
                    );
                  }
                  throw error;
                }

                const approvedItems = prepared.map((item, index) => {
                  const approved = approvedResults[index]!;
                  return {
                    request: item.request,
                    permission: approved.permission,
                    memo: approved.memo,
                  };
                });

                const signStarted = performance.now();
                try {
                  const storedList =
                    await delegationService.createExecutionPermissions({
                      items: approvedItems,
                      onDelegationsSigned: onSigningAuthenticated,
                    });
                  const durationMs = Math.round(
                    performance.now() - signStarted,
                  );
                  for (const stored of storedList) {
                    eventBus.emitAnalytics(
                      new DelegationCreatedEvent(
                        hostDomain,
                        account,
                        stored.chainId,
                        durationMs,
                      ),
                    );
                  }
                  return storedList.map((stored) => stored.permissionResponse);
                } catch (error: unknown) {
                  const durationMs = Math.round(
                    performance.now() - signStarted,
                  );
                  const chainId = approvedItems[0]!.request.chainId;
                  if (isAnalyticsCancelled(error)) {
                    eventBus.emitAnalytics(
                      new DelegationCreateCancelledEvent(
                        hostDomain,
                        account,
                        chainId,
                        durationMs,
                      ),
                    );
                  } else {
                    eventBus.emitAnalytics(
                      new DelegationCreateFailedEvent(
                        hostDomain,
                        account,
                        chainId,
                        analyticsErrorCode(error),
                        durationMs,
                      ),
                    );
                  }
                  throw error;
                }
              } finally {
                await display.hide();
              }
            },
            revokeExecutionPermission: async (params) => {
              await ensureOnboardedForSigning();
              const wallet = await owsProvider.getWallet();
              const display = await wallet.requestDisplay();
              try {
                const stored = await delegationService.findByPermissionContext(
                  params.permissionContext,
                );
                const { hostDomain } = await configProvider.getConfig();
                if (
                  stored &&
                  stored.hostDomain.toLowerCase() !== hostDomain.toLowerCase()
                ) {
                  throw new OwsInvalidParamsError(
                    "Cannot revoke a permission granted to a different host",
                  );
                }
                const chainId = stored?.chainId ?? rpcHelper.getChainId();
                const chain = resolveChain(chainId);
                if (!chain?.useRelayer) {
                  throw new OwsInvalidParamsError(
                    `Chain ${chainId} does not support canceling permissions`,
                  );
                }
                const owner =
                  useWalletSessionStore.getState().evmAddress ||
                  loadCachedEvmAddress();
                if (!owner) {
                  throw new OwsInvalidParamsError(
                    "Wallet address is required to cancel a permission",
                  );
                }
                const cancelWork = await delegationService.buildCancelWork({
                  chainId,
                  ...(stored ? { stored } : {}),
                  permissionContext: params.permissionContext,
                });
                const domain =
                  stored?.hostDomain ?? transactionUtils.resolveHostDomain();
                const started = performance.now();
                const account = analyticsAccountAddress(owner);
                await runWithAnalytics(
                  (event) => eventBus.emitAnalytics(event),
                  async () => {
                    const txHashes = await ask<EVMTransactionHash[] | null>(
                      ({ id, resolve, reject }) => ({
                        id,
                        kind: "cancelDelegation",
                        request: {
                          domain: String(domain),
                          ownerAddress: owner,
                          items: [
                            {
                              memo: stored?.memo ?? "",
                              chainName: chain.label,
                              chainId,
                              work: cancelWork,
                            },
                          ],
                          allowSkipOnchain: Boolean(stored),
                        },
                        execute: async (payment, ui) => {
                          const batch =
                            await delegationService.cancelDelegations({
                              items: [
                                {
                                  chainId,
                                  ...(stored ? { stored } : {}),
                                  permissionContext: params.permissionContext,
                                },
                              ],
                              paymentToken: payment.paymentToken,
                              feeAtoms: payment.feeAtoms,
                              paymentChainId: payment.paymentChainId,
                              ...ui,
                            });
                          return batch.results.map((r) => r.transactionHash);
                        },
                        executeLocal: async () => {
                          if (!stored) {
                            throw new Error(
                              "Skip onchain cancellation requires a stored permission",
                            );
                          }
                          await delegationService.removeStoredDelegation(
                            stored,
                          );
                        },
                        resolve,
                        reject,
                      }),
                    );
                    return txHashes?.[0] ?? null;
                  },
                  {
                    success: (txHash) =>
                      new DelegationCancelledEvent(
                        hostDomain,
                        account,
                        chainId,
                        txHash,
                        Math.round(performance.now() - started),
                      ),
                    cancelled: () =>
                      new DelegationCancelAbortedEvent(
                        hostDomain,
                        account,
                        chainId,
                        Math.round(performance.now() - started),
                      ),
                    failed: (errorCode) =>
                      new DelegationCancelFailedEvent(
                        hostDomain,
                        account,
                        chainId,
                        errorCode,
                        Math.round(performance.now() - started),
                      ),
                  },
                );
                return null;
              } finally {
                await display.hide();
              }
            },
            getSupportedExecutionPermissions: () =>
              delegationService.getSupportedExecutionPermissions(),
            getGrantedExecutionPermissions: async () => {
              await ensureReady();
              const { hostDomain } = await configProvider.getConfig();
              return delegationService.getGrantedExecutionPermissions(
                hostDomain,
              );
            },
          },
        },
      );
      rpcHelperRef.current = rpcHelper;
      owsProvider.setRpcHelper(rpcHelper);
      session.setChainId(rpcHelper.getChainId());
      chainEvents = rpcHelper.events;

      registerSwitchChainRpc(wallet, rpcHelper);
      registerFocusModeRpc(wallet, rpcHelper);

      registerOnrampRpc(wallet, {
        ensureReady,
        getOwnerAddress: () => {
          const address = useWalletSessionStore.getState().evmAddress;
          if (!address || String(address).toLowerCase() === "0x0") {
            return null;
          }
          return address;
        },
      });

      registerGetUpgradedRpc(wallet, {
        ensureReady,
        getOwnerAddress: () => {
          const address = useWalletSessionStore.getState().evmAddress;
          if (!address || String(address).toLowerCase() === "0x0") {
            return null;
          }
          return address;
        },
        transactionService,
      });

      registerGetBitcoinBalanceRpc(wallet, {
        ensureReady,
        bitcoinService,
        owsProvider,
      });

      registerRequestCancelDelegationsRpc(wallet, {
        configProvider,
        delegationService,
        ensureOnboardedForSigning,
        refreshVaultFromRelayer: async () => {
          await credentialRepository.refreshFromRelayer();
          const listed = await credentialRepository.list();
          useWalletSessionStore.getState().setCredentialCount(listed.length);
        },
        resolveChain,
        ask,
      });

      registerBridgeRpc(wallet, {
        ensureReady,
        getOwnerAddress: () => {
          const address = useWalletSessionStore.getState().evmAddress;
          if (!address || String(address).toLowerCase() === "0x0") {
            return null;
          }
          return address;
        },
        getSolanaAddress: () => {
          const address = useWalletSessionStore.getState().solanaAddress;
          if (!address || address === "—") {
            return null;
          }
          return address;
        },
        getSessionChainId: () => {
          const id = useWalletSessionStore.getState().chainId;
          if (ChainUtils.isBitcoinChainId(id)) {
            return DEFAULT_CHAIN_ID;
          }
          return id;
        },
        chainRepository,
        knownAssetRepository,
        trackedAssetRepository,
        cctpUtils,
      });

      registerAddAssetRpc(wallet, {
        ensureReady,
        knownAssetRepository,
        trackedAssetRepository,
        solanaService,
        credentialRepository,
        getOwnerAddress: () => useWalletSessionStore.getState().evmAddress,
        getSolanaAddress: () => {
          const address = useWalletSessionStore.getState().solanaAddress;
          if (!address || address === "—") return null;
          return address;
        },
        requestAddAssetApproval: (request) =>
          ask<boolean>(({ id, resolve }) => ({
            id,
            kind: "addAsset",
            request,
            resolve,
          })),
      });

      registerCreateAccountRpc(wallet, {
        createNewWallet,
        createNewWalletFromUi,
        createPasskeyRegistrationOnly,
      });

      registerWalletCalls(wallet, {
        storage: walletStorage,
        hostOriginProvider,
        chainRepository,
        transactionService,
        transactionUtils,
        knownAssetRepository,
        trackedAssetRepository,
        relayerRepository,
        clearSigningService,
        blockchain,
        ensureOnboardedForSigning,
        ask,
      });

      registerApprovalSigning(wallet, signer, {
        ensureReady: ensureOnboardedForSigning,
        onAuthenticated: onSigningAuthenticated,
        chainRpc: rpcHelper,
        approveAndSignPersonalMessage: async (
          request: PersonalSignApprovalRequest,
        ) => {
          const { hostDomain } = await configProvider.getConfig();
          const started = performance.now();
          const account = analyticsAccountAddress(request.address);
          const siweFields = siweUtils.tryParsePersonalMessage(request.message);
          return runWithAnalytics(
            (event) => eventBus.emitAnalytics(event),
            () =>
              ask(({ id, resolve, reject }) =>
                siweFields
                  ? {
                      id,
                      kind: "siwe",
                      source: "personalSign",
                      request,
                      fields: siweFields,
                      hostDomain,
                      resolve,
                      reject,
                    }
                  : {
                      id,
                      kind: "personalSign",
                      request,
                      resolve,
                      reject,
                    },
              ),
            {
              success: () =>
                new PersonalSignEvent(
                  hostDomain,
                  account,
                  request.message.length,
                  Math.round(performance.now() - started),
                ),
              cancelled: () =>
                new PersonalSignCancelledEvent(
                  hostDomain,
                  account,
                  Math.round(performance.now() - started),
                ),
              failed: (errorCode) =>
                new PersonalSignFailedEvent(
                  hostDomain,
                  account,
                  errorCode,
                  Math.round(performance.now() - started),
                ),
            },
          );
        },
        approveAndSignTypedData: async (
          request: SignTypedDataApprovalRequest,
        ) => {
          const { hostDomain } = await configProvider.getConfig();
          const started = performance.now();
          const account = analyticsAccountAddress(request.address);
          const siweFields = siweUtils.tryParseTypedData(request.typedData);
          // SIWE keeps its dedicated modal; anything else tries ERC-7730 first.
          const clearSigning = siweFields
            ? null
            : await clearSigningService.describeTypedData(
                request.typedData,
                request.address,
              );
          return runWithAnalytics(
            (event) => eventBus.emitAnalytics(event),
            () =>
              ask(({ id, resolve, reject }) =>
                siweFields
                  ? {
                      id,
                      kind: "siwe",
                      source: "typedData",
                      request,
                      fields: siweFields,
                      hostDomain,
                      resolve,
                      reject,
                    }
                  : {
                      id,
                      kind: "typedData",
                      request,
                      clearSigning,
                      resolve,
                      reject,
                    },
              ),
            {
              success: () =>
                new TypedSignEvent(
                  hostDomain,
                  account,
                  request.typedData.primaryType,
                  Math.round(performance.now() - started),
                ),
              cancelled: () =>
                new TypedSignCancelledEvent(
                  hostDomain,
                  account,
                  Math.round(performance.now() - started),
                ),
              failed: (errorCode) =>
                new TypedSignFailedEvent(
                  hostDomain,
                  account,
                  errorCode,
                  Math.round(performance.now() - started),
                ),
            },
          );
        },
        approveAndSignTransaction: async (
          request: SendTransactionApprovalRequest,
        ) => {
          const { hostDomain } = await configProvider.getConfig();
          const started = performance.now();
          const account = analyticsAccountAddress(request.address);
          const methodId = analyticsMethodId(request.data);
          const to = request.to;

          return runWithAnalytics(
            (event) => eventBus.emitAnalytics(event),
            async () => {
              if (!request.to) {
                throw new OwsUserRejectedError(
                  "Contract creation is not supported yet",
                );
              }

              await ensureOnboardedForSigning();

              const chain = resolveChain(request.chainId);
              const useRelayer = chain?.useRelayer === true;

              const erc20 = transactionUtils.tryDecodeErc20(
                request.to ? EVMContractAddress(request.to) : null,
                request.data,
              );

              const executeSend = async (
                payment: {
                  paymentToken?: EVMContractAddress;
                  feeAtoms?: TokenAmount;
                  paymentChainId?: EVMChainId;
                },
                ui?: import("../lib/types/domain/RelayerSendUi").IRelayerSendUiCallbacks,
              ) => {
                let relayerOptions:
                  | {
                      paymentToken: EVMContractAddress;
                      feeAtoms: TokenAmount;
                      paymentChainId: EVMChainId;
                    }
                  | undefined;
                if (useRelayer) {
                  const confirmed = requireRelayerConfirmPayment(payment);
                  relayerOptions = {
                    paymentToken: confirmed.paymentToken,
                    feeAtoms: confirmed.feeAtoms,
                    paymentChainId: confirmed.paymentChainId,
                  };
                }

                const valueRaw = String(request.value);
                const value =
                  valueRaw && valueRaw !== "0x0" && valueRaw !== "0x"
                    ? BigInt(valueRaw)
                    : undefined;

                const result = await transactionService.sendTransaction(
                  request.chainId,
                  {
                    to: request.to!,
                    data: request.data,
                    value,
                  },
                  useRelayer && relayerOptions
                    ? { ...relayerOptions, ...ui }
                    : undefined,
                );
                return result.transactionHash;
              };

              let hash: EVMTransactionHash;
              const valueRaw = String(request.value);
              const workValue =
                valueRaw && valueRaw !== "0x0" && valueRaw !== "0x"
                  ? BigInt(valueRaw)
                  : undefined;
              const sendWork = {
                to: request.to!,
                data: request.data,
                value: workValue,
              };
              if (erc20?.kind === "transfer") {
                const known = await knownAssetRepository.getKnownAsset(
                  request.chainId,
                  erc20.tokenAddress,
                );
                const tracked = (
                  await trackedAssetRepository.list(request.chainId)
                ).find(
                  (asset) =>
                    asset.chainId === request.chainId &&
                    asset.address === erc20.tokenAddress,
                );
                hash = await ask<EVMTransactionHash>(
                  ({ id, resolve, reject }) => ({
                    id,
                    kind: "confirmTransfer",
                    request: {
                      domain: transactionUtils.resolveHostDomain(),
                      purpose: "transfer",
                      amount: transactionUtils.formatTokenAmount(
                        erc20.amount,
                        tracked?.decimals ?? known?.decimals ?? null,
                      ),
                      tokenName:
                        tracked?.name ?? known?.name ?? erc20.tokenAddress,
                      tokenSymbol: tracked?.symbol ?? known?.symbol ?? "TOKEN",
                      tokenAddress: erc20.tokenAddress,
                      receiver: erc20.recipient,
                      chainName: transactionUtils.chainLabelFor(
                        request.chainId,
                        chainRepository.getCatalog(),
                      ),
                      chainId: request.chainId,
                      ownerAddress: request.address,
                      useRelayer,
                      work: sendWork,
                    },
                    execute: executeSend,
                    resolve,
                    reject,
                  }),
                );
              } else if (erc20?.kind === "approve") {
                const known = await knownAssetRepository.getKnownAsset(
                  request.chainId,
                  erc20.tokenAddress,
                );
                const tracked = (
                  await trackedAssetRepository.list(request.chainId)
                ).find(
                  (asset) =>
                    asset.chainId === request.chainId &&
                    asset.address === erc20.tokenAddress,
                );
                const asset = tracked ?? known;
                if (
                  asset?.type === EAssetType.Erc20 &&
                  asset.symbol &&
                  asset.decimals != null
                ) {
                  hash = await ask<EVMTransactionHash>(
                    ({ id, resolve, reject }) => ({
                      id,
                      kind: "confirmTransfer",
                      request: {
                        domain: transactionUtils.resolveHostDomain(),
                        purpose: "approve",
                        amount: transactionUtils.formatErc20ApproveAmount(
                          erc20.amount,
                          asset.decimals,
                        ),
                        tokenName: asset.name,
                        tokenSymbol: asset.symbol,
                        tokenAddress: erc20.tokenAddress,
                        receiver: erc20.spender,
                        chainName: transactionUtils.chainLabelFor(
                          request.chainId,
                          chainRepository.getCatalog(),
                        ),
                        chainId: request.chainId,
                        ownerAddress: request.address,
                        useRelayer,
                        work: sendWork,
                      },
                      execute: executeSend,
                      resolve,
                      reject,
                    }),
                  );
                } else {
                  hash = await ask<EVMTransactionHash>(
                    ({ id, resolve, reject }) => ({
                      id,
                      kind: "sendTransaction",
                      request: {
                        ...request,
                        useRelayer,
                      },
                      clearSigning: null,
                      execute: executeSend,
                      resolve,
                      reject,
                    }),
                  );
                }
              } else if (
                request.to &&
                isEmptyCalldata(request.data) &&
                workValue != null &&
                workValue > 0n
              ) {
                const native = chain?.nativeCurrency ?? {
                  name: "Ether",
                  symbol: "ETH",
                  decimals: 18,
                };
                hash = await ask<EVMTransactionHash>(
                  ({ id, resolve, reject }) => ({
                    id,
                    kind: "confirmTransfer",
                    request: {
                      domain: transactionUtils.resolveHostDomain(),
                      purpose: "native",
                      amount: transactionUtils.formatTokenAmount(
                        workValue,
                        native.decimals,
                      ),
                      tokenName: native.name,
                      tokenSymbol: native.symbol,
                      receiver: request.to!,
                      chainName: transactionUtils.chainLabelFor(
                        request.chainId,
                        chainRepository.getCatalog(),
                      ),
                      chainId: request.chainId,
                      ownerAddress: request.address,
                      useRelayer,
                      work: sendWork,
                    },
                    execute: executeSend,
                    resolve,
                    reject,
                  }),
                );
              } else {
                const clearSigning =
                  await clearSigningService.describeTransaction(
                    request.chainId,
                    request.address,
                    EVMContractAddress(request.to),
                    request.data,
                    request.value,
                  );
                hash = await ask<EVMTransactionHash>(
                  ({ id, resolve, reject }) => ({
                    id,
                    kind: "sendTransaction",
                    request: {
                      ...request,
                      useRelayer,
                    },
                    clearSigning,
                    execute: executeSend,
                    resolve,
                    reject,
                  }),
                );
              }

              return hash;
            },
            {
              success: (txHash) =>
                new TransactionSubmittedEvent(
                  hostDomain,
                  account,
                  request.chainId,
                  to!,
                  txHash,
                  Math.round(performance.now() - started),
                  methodId,
                ),
              cancelled: () =>
                new TransactionSubmitCancelledEvent(
                  hostDomain,
                  account,
                  request.chainId,
                  Math.round(performance.now() - started),
                  to,
                ),
              failed: (errorCode) =>
                new TransactionSubmitFailedEvent(
                  hostDomain,
                  account,
                  request.chainId,
                  errorCode,
                  Math.round(performance.now() - started),
                  to,
                ),
            },
          );
        },
      });

      registerCredentialsProvider(wallet, signer, {
        repository: credentialRepository,
        oid4vci,
        oid4vp,
        trust: issuerTrust,
        attestationProvider,
        ensureReady,
        ensureDecrypted: () => credentialRepository.ensureDecrypted(),
        ensureOnboarded: ensureOnboardedForSigning,
        onAuthenticated: onSigningAuthenticated,
        emitAnalytics: (event) => eventBus.emitAnalytics(event),
        configProvider,
        requestCredentialOfferApproval: (
          request: CredentialOfferApprovalRequest,
        ) =>
          ask<boolean>(({ id, resolve }) => ({
            id,
            kind: "credentialOffer",
            request,
            resolve,
          })),
        requestCredentialPresentationApproval: (
          request: CredentialPresentationApprovalRequest,
        ) =>
          ask<boolean>(({ id, resolve }) => ({
            id,
            kind: "credentialPresentation",
            request,
            resolve,
          })),
      });

      void wallet.start().catch((error: unknown) => {
        if (cancelled) return;
        console.error("[oneshot-wallet] Postmate handshake failed", error);
        useWalletSessionStore
          .getState()
          .setBootError(error instanceof Error ? error.message : String(error));
      });

      void awaitSigner()
        .then((signer) => {
          if (cancelled) return;
          useWalletSessionStore.getState().setSignerReady(true);
          // Returning sessions hydrate as unlocked with EVM/Solana cache only —
          // backfill Bitcoin addresses from cached secp key (no ceremony).
          hydrateBitcoinAddressesFromCachedSecp(signer);
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          console.error("[oneshot-wallet] Signing Layer failed to load", error);
          useWalletSessionStore
            .getState()
            .setBootError(
              error instanceof Error ? error.message : String(error),
            );
        });

      const listed = await credentialRepository.list();
      if (cancelled) return;
      useWalletSessionStore.getState().setCredentialCount(listed.length);
      const tracked = await trackedAssetRepository.list();
      if (cancelled) return;
      useWalletSessionStore.getState().setTrackedAssetCount(tracked.length);
      useWalletSessionStore.getState().setReady(true);
      console.info("[oneshot-wallet] ready", {
        chainId: rpcHelper.getChainId(),
      });
    }

    void boot().catch((error: unknown) => {
      console.error("[oneshot-wallet] failed to start", error);
      useWalletSessionStore
        .getState()
        .setBootError(error instanceof Error ? error.message : String(error));
    });

    return () => {
      cancelled = true;
      chainEvents?.off("chainChanged", onChainChanged);
    };
    // Boot once; handlers close over ensureReady via ensureReadyRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-only boot
  }, []);
}
