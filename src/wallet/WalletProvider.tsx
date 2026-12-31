import type { OWSSigner } from "@1shotapi/ows-signer-utils";
import {
  type EVMContractAddress,
  type EVMChainId,
  type HexString,
  ChainUtils,
  EVMAccountAddress,
  SolanaAccountAddress,
  type CredentialId,
  type CredentialSummary,
  type EVMTransactionHash,
  type OWSChainId,
  type SolanaChainId,
  type SolanaMintAddress,
  type SolanaTransactionHash,
  type StoredCredential,
} from "@1shotapi/ows-types";
import {
  AddressUtils,
  type IBlockchainProvider,
  type OWSWallet,
  type RpcHelper,
} from "@1shotapi/ows-wallet-utils";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import { CircleContextProvider } from "../circle/CircleContext";
import { openCctpBridge } from "../circle/openCctpBridge";
import { openSolanaBridge } from "../circle/openSolanaBridge";
import {
  BitcoinService,
  BridgeService,
  BusinessTransactionUtils,
  CCTPUtils,
  ClearSigningService,
  DelegationService,
  LiFiUtils,
  PaymentTokenUtils,
  SolanaBridgeService,
  SolanaRelayService,
  SolanaService,
  TransactionService,
} from "../lib/implementations/business";
import { AlchemySolanaRpc } from "../lib/implementations/data/AlchemySolanaRpc";
import { AnkrBitcoinRpc } from "../lib/implementations/data/AnkrBitcoinRpc";
import { BlockscoutAssetActivityRepository } from "../lib/implementations/data/BlockscoutAssetActivityRepository";
import { CachedRelayerVaultRepository } from "../lib/implementations/data/CachedRelayerVaultRepository";
import { CircleRepository } from "../lib/implementations/data/CircleRepository";
import { CompositeAssetActivityRepository } from "../lib/implementations/data/CompositeAssetActivityRepository";
import { EVMRepository } from "../lib/implementations/data/EVMRepository";
import { HardcodedChainRepository } from "../lib/implementations/data/HardcodedChainRepository";
import { HardcodedKnownAssetRepository } from "../lib/implementations/data/HardcodedKnownAssetRepository";
import { LocalStorageTrackedAssetRepository } from "../lib/implementations/data/LocalStorageTrackedAssetRepository";
import { OneshotRelayerRepository } from "../lib/implementations/data/OneshotRelayerRepository";
import { RelayerClearSigningRepository } from "../lib/implementations/data/RelayerClearSigningRepository";
import { SolanaAssetActivityRepository } from "../lib/implementations/data/SolanaAssetActivityRepository";
import { RelayerCredentialsClient } from "../lib/implementations/data/utils/RelayerCredentialsClient";
import {
  ClearSigningEnvironment,
  ConfigProvider,
  CircleProvider,
  OWSProvider,
  SupportedChainsBlockchainProvider,
  EventBus,
  TransactionUtils,
  HostOriginProvider,
  AnalyticsBridge,
  runWithAnalytics,
  SolanaRelayTxBuilder,
  SolanaTxUtils,
} from "../lib/implementations/utils";
import type {
  IBridgeService,
  IBitcoinService,
  IClearSigningService,
  IDelegationService,
  ISolanaBridgeService,
  ISolanaRelayService,
  ISolanaService,
  ITransactionService,
} from "../lib/interfaces/business";
import type { ICCTPUtils } from "../lib/interfaces/business/utils/ICCTPUtils";
import type { ILiFiUtils } from "../lib/interfaces/business/utils/ILiFiUtils";
import type { IPaymentTokenUtils } from "../lib/interfaces/business/utils/IPaymentTokenUtils";
import type {
  ActivityOwnerAddress,
  IAssetActivityRepository,
  IChainRepository,
  ICircleRepository,
  IEVMRepository,
  IKnownAssetRepository,
  IOneshotRelayerRepository,
  IRecordSentActivityParams,
  ITrackedAssetRepository,
} from "../lib/interfaces/data";
import type {
  ICircleProvider,
  IConfigProvider,
  IEventBus,
  IHostOriginProvider,
  IOWSProvider,
  ITransactionUtils,
} from "../lib/interfaces/utils";
import type {
  AssetActivity,
  KnownAsset,
  KnownAssetAddress,
  KnownAssetChainId,
  SolanaKnownAsset,
  SupportedChain,
  TrackedAsset,
} from "../lib/types/domain";
import type {
  IDelegationSummary,
  IStoredDelegation,
} from "../lib/types/domain/StoredDelegation";
import {
  TransactionSubmitCancelledEvent,
  TransactionSubmittedEvent,
  TransactionSubmitFailedEvent,
} from "../lib/types/events/productEvents";
import type { TrackedAssetId, TokenAmount } from "../lib/types/primitives";
import type { DelegationId } from "../lib/types/primitives/DelegationId";
import { createIdbKvBackend } from "../lib/utils/idbStringStore";
import type { AccountConnectStorage } from "../ows/registerAccountConnect";
import {
  loadCachedEvmAddress,
  loadAccountsPermissionGranted,
  saveAccountsPermissionGranted,
  clearAccountsPermissionGranted,
  saveCachedAddresses,
  clearWalletStorage,
} from "../storage";

import { pushModal } from "./pushModal";
import { useWalletSessionStore } from "./sessionStore";
import {
  useWalletAssets,
  type IAddSolanaTrackedAssetOptions,
} from "./useWalletAssets";
import { useWalletAuth } from "./useWalletAuth";
import { useWalletBoot } from "./useWalletBoot";

/**
 * Records the Host origin from the Postmate handshake and refuses handshakes
 * from top-level openers, non-parent windows, and browser-extension embedders.
 * Must start before `wallet.start()` so it runs ahead of Postmate's listener.
 */
const hostOriginProvider: IHostOriginProvider = new HostOriginProvider(
  typeof window === "undefined" ? null : window,
);
hostOriginProvider.start();
/** Filled once the Signing Layer iframe finishes loading / wallet handshake. */
const configProvider: IConfigProvider = new ConfigProvider(hostOriginProvider);
const circleProvider: ICircleProvider = new CircleProvider(configProvider);
const owsProvider: IOWSProvider = new OWSProvider();
const chainRepository: IChainRepository = new HardcodedChainRepository();
const bitcoinRpc = new AnkrBitcoinRpc(configProvider);
const bitcoinService = new BitcoinService(bitcoinRpc, owsProvider);
const solanaRpc = new AlchemySolanaRpc(chainRepository);
const solanaService = new SolanaService(solanaRpc, owsProvider);
const blockchainProvider: IBlockchainProvider =
  new SupportedChainsBlockchainProvider(chainRepository);
const addressUtils = new AddressUtils(blockchainProvider);
const eventBus: IEventBus = new EventBus();
const analyticsBridge = new AnalyticsBridge({
  eventBus,
  owsProvider,
  configProvider,
});
analyticsBridge.start();
const transactionUtils: ITransactionUtils = new TransactionUtils(
  hostOriginProvider,
);
const knownAssetRepository: IKnownAssetRepository =
  new HardcodedKnownAssetRepository(blockchainProvider, solanaRpc);

const walletKvStore = createIdbKvBackend();

const trackedAssetRepository = new LocalStorageTrackedAssetRepository(
  blockchainProvider,
  eventBus,
  configProvider,
  solanaRpc,
  { storage: walletKvStore },
);
// Vault recover replaces the stored rows without the upload change-listener;
// bump the count so Balances / Solana lists repaint with the hydrated assets.
trackedAssetRepository.setHydratedListener(() => {
  void trackedAssetRepository.list().then((listed) => {
    useWalletSessionStore.getState().setTrackedAssetCount(listed.length);
  });
});
const assetActivityRepository: IAssetActivityRepository =
  new CompositeAssetActivityRepository(
    new BlockscoutAssetActivityRepository(eventBus, configProvider, {
      storage: walletKvStore,
    }),
    new SolanaAssetActivityRepository(solanaRpc, eventBus, configProvider, {
      storage: walletKvStore,
    }),
  );
const oneshotRelayerRepository: IOneshotRelayerRepository =
  new OneshotRelayerRepository();
const solanaRelayService: ISolanaRelayService = new SolanaRelayService(
  chainRepository,
  oneshotRelayerRepository,
  solanaRpc,
  owsProvider,
  new SolanaRelayTxBuilder(),
  new SolanaTxUtils(),
  transactionUtils,
);
const evmRepository: IEVMRepository = new EVMRepository(
  blockchainProvider,
  owsProvider,
);
const circleRepository: ICircleRepository = new CircleRepository();

const relayerCredentialsClient = new RelayerCredentialsClient({
  configProvider,
  owsProvider,
});

const credentialRepository = new CachedRelayerVaultRepository({
  client: relayerCredentialsClient,
  owsProvider,
  trackedAssetSync: trackedAssetRepository,
});

const paymentTokenUtils = new PaymentTokenUtils(
  chainRepository,
  oneshotRelayerRepository,
  trackedAssetRepository,
);

const businessTransactionUtils = new BusinessTransactionUtils({
  chainRepository,
  relayerRepository: oneshotRelayerRepository,
  trackedAssetRepository,
  paymentTokenUtils,
  blockchain: blockchainProvider,
  presentationTransactionUtils: transactionUtils,
  owsProvider,
  delegationRepository: credentialRepository,
});

const cctpUtils: ICCTPUtils = new CCTPUtils();
const liFiUtils: ILiFiUtils = new LiFiUtils();

const transactionService: ITransactionService = new TransactionService({
  chainRepository,
  relayerRepository: oneshotRelayerRepository,
  evmRepository,
  transactionUtils: businessTransactionUtils,
});

const clearSigningService: IClearSigningService = new ClearSigningService(
  new RelayerClearSigningRepository(configProvider),
  new ClearSigningEnvironment(
    chainRepository,
    knownAssetRepository,
    trackedAssetRepository,
    blockchainProvider,
  ),
);

const bridgeService: IBridgeService = new BridgeService(
  chainRepository,
  knownAssetRepository,
  circleRepository,
  businessTransactionUtils,
  cctpUtils,
  blockchainProvider,
  solanaRpc,
);

const solanaBridgeService: ISolanaBridgeService = new SolanaBridgeService(
  chainRepository,
  knownAssetRepository,
  circleRepository,
  cctpUtils,
  solanaRpc,
  owsProvider,
);

const delegationService: IDelegationService = new DelegationService(
  chainRepository,
  credentialRepository,
  blockchainProvider,
  businessTransactionUtils,
  transactionUtils,
  owsProvider,
  liFiUtils,
);

const walletStorage: AccountConnectStorage = {
  loadCachedEvmAddress,
  saveCachedAddresses: (evm, solana) => {
    saveCachedAddresses(evm, solana);
    const session = useWalletSessionStore.getState();
    if (solana) {
      session.setAddresses(evm, solana);
    } else {
      session.setAddresses(evm, session.solanaAddress);
    }
  },
  loadAccountsPermissionGranted,
  saveAccountsPermissionGranted,
  clearAccountsPermissionGranted,
};

/** Imperative wallet APIs that need refs / boot (not UI session state). */
export type WalletContextValue = {
  /** Startup singletons — prefer these over constructing repos/utils in components. */
  chainRepository: IChainRepository;
  blockchainProvider: IBlockchainProvider;
  addressUtils: AddressUtils;
  configProvider: IConfigProvider;
  transactionUtils: ITransactionUtils;
  knownAssetRepository: IKnownAssetRepository;
  trackedAssetRepository: ITrackedAssetRepository;
  assetActivityRepository: IAssetActivityRepository;
  oneshotRelayerRepository: IOneshotRelayerRepository;
  evmRepository: IEVMRepository;
  transactionService: ITransactionService;
  paymentTokenUtils: IPaymentTokenUtils;
  bridgeService: IBridgeService;
  solanaBridgeService: ISolanaBridgeService;
  bitcoinService: IBitcoinService;
  solanaService: ISolanaService;
  solanaRelayService: ISolanaRelayService;
  delegationService: IDelegationService;
  liFiUtils: ILiFiUtils;
  eventBus: IEventBus;

  chains: SupportedChain[];
  resolveChain: (chainId: OWSChainId) => SupportedChain | null;
  signerContainerRef: RefObject<HTMLDivElement | null>;
  getSigner: () => OWSSigner | null;
  /** Resolves when the Signing Layer iframe has finished loading. */
  awaitSignerReady: () => Promise<OWSSigner>;
  /** Awaits Signing Layer load, then unlocks / runs setup if needed. */
  ensureReady: () => Promise<void>;
  setUnlocked: (value: boolean) => void;
  refreshAddresses: () => Promise<void>;
  refreshCredentialCount: () => Promise<void>;
  switchChain: (chainId: OWSChainId) => Promise<void>;
  requestHide: () => Promise<void>;
  listCredentials: () => Promise<CredentialSummary[]>;
  getCredential: (
    credentialId: CredentialId,
  ) => Promise<StoredCredential | undefined>;
  refreshCredentialsFromRelayer: () => Promise<void>;
  listDelegations: () => Promise<IDelegationSummary[]>;
  getDelegation: (
    delegationId: DelegationId,
  ) => Promise<IStoredDelegation | undefined>;
  refreshDelegationsFromRelayer: () => Promise<void>;
  /**
   * In-wallet cancel from the Delegations tab. Opens the same confirm modal as
   * `requestCancelDelegations` / `wallet_revokeExecutionPermission`, then
   * deletes vault rows on success. `transactionHashes` is null when the user
   * skipped on-chain cancellation.
   */
  cancelStoredDelegations: (delegationIds: readonly DelegationId[]) => Promise<{
    results: Array<{
      chainId: EVMChainId;
      transactionHash: EVMTransactionHash;
    }>;
    /** Null when the user skipped on-chain cancellation. */
    transactionHashes: EVMTransactionHash[] | null;
  }>;
  listTrackedAssets: (chainId?: KnownAssetChainId) => Promise<TrackedAsset[]>;
  listSolanaKnownAssets: (
    chainId: SolanaChainId,
  ) => Promise<SolanaKnownAsset[]>;
  addTrackedAsset: (
    chainId: EVMChainId,
    address: EVMContractAddress,
  ) => Promise<TrackedAsset>;
  addSolanaTrackedAsset: (
    chainId: SolanaChainId,
    mint: SolanaMintAddress,
    options?: IAddSolanaTrackedAssetOptions,
  ) => Promise<TrackedAsset>;
  removeTrackedAsset: (
    chainId: KnownAssetChainId,
    address: KnownAssetAddress,
  ) => Promise<void>;
  /**
   * Close empty ATA on-chain and untrack (one RelayerAuth-prefetch sign).
   * `closeAta` replaces the wallet's own SOL-fee close, e.g. to send it
   * through the 1Shot Relayer.
   */
  closeSolanaAtaAndUntrack: (
    chainId: SolanaChainId,
    mint: SolanaMintAddress,
    owner: SolanaAccountAddress,
    closeAta?: () => Promise<SolanaTransactionHash>,
  ) => Promise<void>;
  getKnownAsset: (
    chainId: KnownAssetChainId,
    address: KnownAssetAddress,
  ) => Promise<KnownAsset | null>;
  resolveTrackedAsset: (
    chainId: EVMChainId,
    address: EVMContractAddress,
  ) => Promise<TrackedAsset>;
  requestBalanceRefresh: (
    id?: TrackedAssetId,
    chainId?: KnownAssetChainId,
  ) => Promise<void>;
  listAssetActivity: (
    owner: ActivityOwnerAddress,
    asset: TrackedAsset,
    limit?: number,
  ) => Promise<AssetActivity[]>;
  recordSentActivity: (
    params: IRecordSentActivityParams,
  ) => Promise<AssetActivity>;
  /**
   * In-wallet submit (TransferTokensModal). Does not show host consent —
   * callers already collected amount/recipient. Branches via TransactionService
   * (`useRelayer` → 7710, else raw RPC).
   */
  sendTransaction: (
    chainId: EVMChainId,
    to: EVMAccountAddress | EVMContractAddress,
    data: HexString,
    value?: bigint,
    payment?: {
      paymentToken: EVMContractAddress;
      feeAtoms: TokenAmount;
      paymentChainId?: EVMChainId;
    },
    /** After the passkey, before the receipt wait. */
    onAwaitingConfirmation?: () => void,
  ) => Promise<EVMTransactionHash>;
  /**
   * In-wallet native Send — always eth_sendRawTransaction (never the relayer).
   */
  sendNativeTransfer: (
    chainId: EVMChainId,
    to: EVMAccountAddress,
    value: bigint,
    /** After the passkey, before broadcast and the receipt wait. */
    onSigned?: () => void,
  ) => Promise<EVMTransactionHash>;
  /** Gas fee preview for native Send Max / summary. */
  estimateNativeTransferFee: (chainId: EVMChainId) => Promise<{
    gasPrice: bigint;
    maxPriorityFeePerGas: bigint;
    feeAtoms: bigint;
  }>;
  openExportPrivateKey: () => Promise<void>;
  openImportPrivateKey: () => Promise<boolean>;
  openAdvancedOptions: (options?: { allowExport?: boolean }) => Promise<void>;
  loginWithPasskey: () => Promise<void>;
  createNewWalletFromUi: () => Promise<void>;
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet(): WalletContextValue {
  const value = useContext(WalletContext);
  if (!value) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return value;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const signerContainerRef = useRef<HTMLDivElement | null>(null);
  const walletRef = useRef<OWSWallet | null>(null);
  const signerRef = useRef<OWSSigner | null>(null);
  const rpcHelperRef = useRef<RpcHelper | null>(null);
  const awaitSignerRef = useRef<(() => Promise<OWSSigner>) | null>(null);

  const [chains, setChains] = useState<SupportedChain[]>(() =>
    [...chainRepository.getCatalog()].filter((c) => c.enabled),
  );

  const resolveChain = useCallback(
    (chainId: OWSChainId): SupportedChain | null => {
      const key = String(chainId).toLowerCase();
      return (
        chainRepository
          .getCatalog()
          .find((chain) => String(chain.chainId).toLowerCase() === key) ?? null
      );
    },
    [],
  );

  const refreshAllowedChains = useCallback(async () => {
    const listed = await chainRepository.list();
    setChains(listed);
    const session = useWalletSessionStore.getState();
    const stillAllowed = listed.some(
      (chain) =>
        String(chain.chainId).toLowerCase() ===
        String(session.chainId).toLowerCase(),
    );
    if (!stillAllowed && listed[0]) {
      const next = listed[0];
      session.setChainId(next.chainId);
      const rpc = rpcHelperRef.current;
      if (rpc && ChainUtils.isEVMChainId(next.chainId)) {
        try {
          await rpc.switchChain(next.chainId);
        } catch (error: unknown) {
          console.warn(
            "[oneshot-wallet] failed to switch after allowlist",
            error,
          );
        }
      } else {
        walletRef.current?.providerEvents.emit("chainChanged", next.chainId);
      }
    }
  }, []);

  useEffect(() => {
    return chainRepository.onAllowedChainsChanged(() => {
      void refreshAllowedChains();
    });
  }, [refreshAllowedChains]);

  const evmAddress = useWalletSessionStore((state) => state.evmAddress);
  const solanaAddress = useWalletSessionStore((state) => state.solanaAddress);
  const unlocked = useWalletSessionStore((state) => state.unlocked);
  useEffect(() => {
    if (
      !unlocked ||
      !evmAddress ||
      String(evmAddress).toLowerCase() === "0x0"
    ) {
      return;
    }
    let cancelled = false;
    void bridgeService.resume(evmAddress).then((inFlight) => {
      if (cancelled || !inFlight) return;
      if (!ChainUtils.isEVMChainId(inFlight.sourceChainId)) return;
      void openCctpBridge({
        sourceChainId: ChainUtils.asEVMChainId(inFlight.sourceChainId),
        ownerAddress: evmAddress,
        resume: inFlight,
      }).catch(() => {
        /* user closed resume modal */
      });
    });
    return () => {
      cancelled = true;
    };
  }, [evmAddress, unlocked]);

  useEffect(() => {
    if (!unlocked || !solanaAddress || solanaAddress === "—") {
      return;
    }
    let cancelled = false;
    void solanaBridgeService.resume(solanaAddress).then((inFlight) => {
      if (cancelled || !inFlight) return;
      if (!ChainUtils.isSolanaChainId(inFlight.sourceChainId)) return;
      const sourceChainId = ChainUtils.asSolanaChainId(inFlight.sourceChainId);
      void knownAssetRepository
        .getCctpBridgeAsset(sourceChainId)
        .then(async (usdc) => {
          if (cancelled || !usdc) return;
          const tracked = await trackedAssetRepository.list();
          const row = tracked.find(
            (a) =>
              a.chainId === sourceChainId &&
              String(a.address).toLowerCase() ===
                String(usdc.address).toLowerCase() &&
              a.ataAddress,
          );
          if (!row?.ataAddress) return;
          void openSolanaBridge({
            sourceChainId,
            ownerAddress: solanaAddress,
            mint: usdc.address as SolanaMintAddress,
            burnAta: row.ataAddress,
            resume: inFlight,
          }).catch(() => {
            /* user closed resume modal */
          });
        });
    });
    return () => {
      cancelled = true;
    };
  }, [solanaAddress, unlocked]);

  const {
    setUnlocked,
    refreshAddresses,
    refreshCredentialCount,
    loginWithPasskey,
    createNewWallet,
    createNewWalletFromUi,
    createPasskeyRegistrationOnly,
    ensureReady,
    ensureReadyRef,
    ensureOnboardedForSigning,
    onSigningAuthenticated,
    awaitSignerReady,
  } = useWalletAuth({
    signerRef,
    walletRef,
    awaitSignerRef,
    credentialRepository,
    relayerCredentialsClient,
    eventBus,
    configProvider,
  });

  // Keep create callbacks current for mount-only wallet boot closures.
  const createNewWalletRef = useRef(createNewWallet);
  const createNewWalletFromUiRef = useRef(createNewWalletFromUi);
  const createPasskeyRegistrationOnlyRef = useRef(
    createPasskeyRegistrationOnly,
  );
  useEffect(() => {
    createNewWalletRef.current = createNewWallet;
    createNewWalletFromUiRef.current = createNewWalletFromUi;
    createPasskeyRegistrationOnlyRef.current = createPasskeyRegistrationOnly;
  }, [createNewWallet, createNewWalletFromUi, createPasskeyRegistrationOnly]);

  const {
    listCredentials,
    getCredential,
    refreshCredentialsFromRelayer,
    listDelegations,
    getDelegation,
    refreshDelegationsFromRelayer,
    listTrackedAssets,
    listSolanaKnownAssets,
    addTrackedAsset,
    addSolanaTrackedAsset,
    removeTrackedAsset,
    closeSolanaAtaAndUntrack,
    getKnownAsset,
    resolveTrackedAsset,
    requestBalanceRefresh,
    listAssetActivity,
    recordSentActivity,
  } = useWalletAssets({
    credentialRepository,
    knownAssetRepository,
    trackedAssetRepository,
    assetActivityRepository,
    solanaService,
    eventBus,
    awaitSignerReady,
    refreshCredentialCount,
  });

  useWalletBoot({
    signerContainerRef,
    walletRef,
    signerRef,
    rpcHelperRef,
    awaitSignerRef,
    ensureReadyRef,
    ensureReady,
    ensureOnboardedForSigning,
    onSigningAuthenticated,
    createNewWallet: (accountName) => createNewWalletRef.current(accountName),
    createNewWalletFromUi: () => createNewWalletFromUiRef.current(),
    createPasskeyRegistrationOnly: (accountName) =>
      createPasskeyRegistrationOnlyRef.current(accountName),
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
    blockchain: blockchainProvider,
    relayerRepository: oneshotRelayerRepository,
    clearSigningService,
  });

  const switchChain = useCallback(async (next: OWSChainId) => {
    if (ChainUtils.isBitcoinChainId(next) || ChainUtils.isSolanaChainId(next)) {
      const session = useWalletSessionStore.getState();
      session.setChainId(next);
      if (session.focusedAssetAddress) {
        session.setFocusedAssetAddress(null);
      }
      walletRef.current?.providerEvents.emit("chainChanged", next);
      return;
    }

    if (!ChainUtils.isEVMChainId(next)) {
      useWalletSessionStore.getState().setChainId(next);
      walletRef.current?.providerEvents.emit("chainChanged", next);
      return;
    }

    const rpc = rpcHelperRef.current;
    if (!rpc) {
      useWalletSessionStore.getState().setChainId(next);
      return;
    }
    const previous = rpc.getChainId();
    try {
      await rpc.switchChain(next);
      // RpcHelper no-ops when already on `next` (e.g. session was Bitcoin while
      // the helper stayed on Arc). Sync session + notify when the event path
      // did not run — avoid double-emit when onChainChanged already updated.
      const session = useWalletSessionStore.getState();
      if (
        String(session.chainId).toLowerCase() !== String(next).toLowerCase()
      ) {
        session.setChainId(next);
        walletRef.current?.providerEvents.emit("chainChanged", next);
      }
    } catch (error: unknown) {
      useWalletSessionStore.getState().setChainId(previous);
      console.error("[oneshot-wallet] chain switch failed", error);
      throw error;
    }
  }, []);

  const requestHide = useCallback(async () => {
    await walletRef.current?.requestHide();
  }, []);

  const sendTransaction = useCallback(
    async (
      chainId: EVMChainId,
      to: EVMAccountAddress | EVMContractAddress,
      data: HexString,
      value?: bigint,
      payment?: {
        paymentToken: EVMContractAddress;
        feeAtoms: TokenAmount;
      },
      onAwaitingConfirmation?: () => void,
    ) => {
      const { hostDomain } = await configProvider.getConfig();
      const started = performance.now();
      const methodId = data.length >= 10 ? data.slice(0, 10) : null;
      const accountAddress = (): EVMAccountAddress =>
        useWalletSessionStore.getState().evmAddress ||
        loadCachedEvmAddress() ||
        EVMAccountAddress("0x0");

      return runWithAnalytics(
        (event) => eventBus.emitAnalytics(event),
        async () => {
          await ensureOnboardedForSigning();
          const result = await transactionService.sendTransaction(
            chainId,
            { to, data, value },
            {
              ...payment,
              // Flyout is already open for in-wallet Send — do not requestHide
              // after passkey (host eth_sendTransaction defaults to hide).
              retainDisplayDuringSubmit: true,
              onAwaitingConfirmation,
            },
          );
          await onSigningAuthenticated();
          return result.transactionHash;
        },
        {
          success: (txHash) =>
            new TransactionSubmittedEvent(
              hostDomain,
              accountAddress(),
              chainId,
              to,
              txHash,
              Math.round(performance.now() - started),
              methodId,
            ),
          cancelled: () =>
            new TransactionSubmitCancelledEvent(
              hostDomain,
              accountAddress(),
              chainId,
              Math.round(performance.now() - started),
              to,
            ),
          failed: (errorCode) =>
            new TransactionSubmitFailedEvent(
              hostDomain,
              accountAddress(),
              chainId,
              errorCode,
              Math.round(performance.now() - started),
              to,
            ),
        },
      );
    },
    [ensureOnboardedForSigning, onSigningAuthenticated],
  );

  const sendNativeTransfer = useCallback(
    async (
      chainId: EVMChainId,
      to: EVMAccountAddress,
      value: bigint,
      onSigned?: () => void,
    ) => {
      const { hostDomain } = await configProvider.getConfig();
      const started = performance.now();
      const accountAddress = (): EVMAccountAddress =>
        useWalletSessionStore.getState().evmAddress ||
        loadCachedEvmAddress() ||
        EVMAccountAddress("0x0");

      return runWithAnalytics(
        (event) => eventBus.emitAnalytics(event),
        async () => {
          await ensureOnboardedForSigning();
          const result = await transactionService.sendNativeTransfer(
            chainId,
            to,
            value,
            onSigned,
          );
          await onSigningAuthenticated();
          return result.transactionHash;
        },
        {
          success: (txHash) =>
            new TransactionSubmittedEvent(
              hostDomain,
              accountAddress(),
              chainId,
              to,
              txHash,
              Math.round(performance.now() - started),
              null,
            ),
          cancelled: () =>
            new TransactionSubmitCancelledEvent(
              hostDomain,
              accountAddress(),
              chainId,
              Math.round(performance.now() - started),
              to,
            ),
          failed: (errorCode) =>
            new TransactionSubmitFailedEvent(
              hostDomain,
              accountAddress(),
              chainId,
              errorCode,
              Math.round(performance.now() - started),
              to,
            ),
        },
      );
    },
    [ensureOnboardedForSigning, onSigningAuthenticated],
  );

  const estimateNativeTransferFee = useCallback(
    (chainId: EVMChainId) =>
      transactionService.estimateNativeTransferFee(chainId),
    [],
  );

  const cancelStoredDelegations = useCallback(
    async (delegationIds: readonly DelegationId[]) => {
      await ensureOnboardedForSigning();
      await credentialRepository.ensureDecrypted();
      if (delegationIds.length === 0) {
        throw new Error("Select at least one permission to cancel.");
      }

      const found = await Promise.all(
        delegationIds.map((delegationId) =>
          credentialRepository.getDelegation(delegationId),
        ),
      );
      const storedList: IStoredDelegation[] = found.map((stored) => {
        if (!stored) {
          throw new Error("Permission not found in local cache.");
        }
        return stored;
      });

      for (const stored of storedList) {
        const chain = resolveChain(stored.chainId);
        if (!chain?.useRelayer) {
          throw new Error(
            `Chain ${stored.chainId} does not support canceling permissions`,
          );
        }
      }

      const owner =
        useWalletSessionStore.getState().evmAddress || loadCachedEvmAddress();
      if (!owner) {
        throw new Error("Wallet address is required to cancel a permission");
      }

      const items = await Promise.all(
        storedList.map(async (stored) => {
          const chain = resolveChain(stored.chainId)!;
          const work = await delegationService.buildCancelWork({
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

      const domain = String(storedList[0]!.hostDomain);
      const transactionHashes = await pushModal<EVMTransactionHash[] | null>(
        ({ id, resolve, reject }) => ({
          id,
          kind: "cancelDelegation",
          request: {
            domain,
            ownerAddress: owner,
            items,
            allowSkipOnchain: true,
          },
          execute: async (payment, ui) => {
            const batch = await delegationService.cancelDelegations({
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
            await delegationService.removeStoredDelegations(storedList);
          },
          resolve,
          reject,
        }),
      );
      await onSigningAuthenticated();
      if (transactionHashes === null) {
        return { results: [], transactionHashes: null };
      }
      // One hash per unique chain (cancelDelegations groups by chain).
      const chainOrder: EVMChainId[] = [];
      const seen = new Set<EVMChainId>();
      for (const stored of storedList) {
        if (seen.has(stored.chainId)) continue;
        seen.add(stored.chainId);
        chainOrder.push(stored.chainId);
      }
      return {
        results: transactionHashes.map((transactionHash, index) => ({
          chainId: chainOrder[index] ?? chainOrder[0]!,
          transactionHash,
        })),
        transactionHashes,
      };
    },
    [ensureOnboardedForSigning, onSigningAuthenticated, resolveChain],
  );

  const openExportPrivateKey = useCallback(async () => {
    const wallet = walletRef.current;
    if (!wallet) return;
    const display = await wallet.requestDisplay();
    try {
      await pushModal<void>(({ id, resolve, reject }) => ({
        id,
        kind: "exportPrivateKey",
        resolve,
        reject,
      }));
    } finally {
      await display.hide();
    }
  }, []);

  const openImportPrivateKey = useCallback(async () => {
    const wallet = walletRef.current;
    if (!wallet) return false;
    const display = await wallet.requestDisplay();
    try {
      const imported = await pushModal<boolean>(({ id, resolve, reject }) => ({
        id,
        kind: "importPrivateKey",
        resolve,
        reject,
      }));
      if (imported) {
        setUnlocked(true);
        useWalletSessionStore.getState().setWalletCreated(true);
        await refreshAddresses();
      }
      return imported;
    } finally {
      await display.hide();
    }
  }, [refreshAddresses, setUnlocked]);

  const openAdvancedOptions = useCallback(
    async (options?: { allowExport?: boolean }) => {
      const wallet = walletRef.current;
      if (!wallet) return;
      const allowExport = options?.allowExport !== false;
      const display = await wallet.requestDisplay();
      let choice: import("./modalTypes").AdvancedOptionsChoice = "close";
      try {
        choice = await pushModal<import("./modalTypes").AdvancedOptionsChoice>(
          ({ id, resolve }) => ({
            id,
            kind: "advancedOptions",
            allowExport,
            resolve,
          }),
        );
      } finally {
        // Change Account lands on OnboardingPanel — keep the wallet open.
        if (choice === "changeAccount") {
          display.release();
        } else {
          await display.hide();
        }
      }
      if (choice === "export") {
        await openExportPrivateKey();
      } else if (choice === "import") {
        await openImportPrivateKey();
      } else if (choice === "changeAccount") {
        await clearWalletStorage();
        credentialRepository.invalidateLocalCache();
        await signerRef.current?.clearSession();
        const session = useWalletSessionStore.getState();
        session.setUnlocked(false);
        session.setWalletCreated(false);
        session.setAddresses(
          EVMAccountAddress("0x0"),
          SolanaAccountAddress("—"),
          null,
          null,
        );
        session.setCredentialCount(0);
        session.setTrackedAssetCount(0);
        session.unfocusWallet();
        walletRef.current?.providerEvents.emit("accountsChanged", []);
        // Land on OnboardingPanel (login / create). Do not call ensureReady —
        // that would immediately reopen the setup modal.
      }
    },
    [openExportPrivateKey, openImportPrivateKey],
  );

  const getSigner = useCallback(() => signerRef.current, []);

  const value = useMemo<WalletContextValue>(
    () => ({
      chainRepository,
      blockchainProvider,
      addressUtils,
      configProvider,
      transactionUtils,
      knownAssetRepository,
      trackedAssetRepository,
      assetActivityRepository,
      oneshotRelayerRepository,
      evmRepository,
      transactionService,
      paymentTokenUtils,
      bridgeService,
      solanaBridgeService,
      bitcoinService,
      solanaService,
      solanaRelayService,
      delegationService,
      liFiUtils,
      eventBus,
      chains,
      resolveChain,
      signerContainerRef,
      getSigner,
      awaitSignerReady,
      ensureReady,
      setUnlocked,
      refreshAddresses,
      refreshCredentialCount,
      switchChain,
      requestHide,
      listCredentials,
      getCredential,
      refreshCredentialsFromRelayer,
      listDelegations,
      getDelegation,
      refreshDelegationsFromRelayer,
      cancelStoredDelegations,
      listTrackedAssets,
      listSolanaKnownAssets,
      addTrackedAsset,
      addSolanaTrackedAsset,
      removeTrackedAsset,
      closeSolanaAtaAndUntrack,
      getKnownAsset,
      resolveTrackedAsset,
      requestBalanceRefresh,
      listAssetActivity,
      recordSentActivity,
      sendTransaction,
      sendNativeTransfer,
      estimateNativeTransferFee,
      openExportPrivateKey,
      openImportPrivateKey,
      openAdvancedOptions,
      loginWithPasskey,
      createNewWalletFromUi,
    }),
    [
      chains,
      resolveChain,
      getSigner,
      awaitSignerReady,
      ensureReady,
      setUnlocked,
      refreshAddresses,
      refreshCredentialCount,
      switchChain,
      requestHide,
      listCredentials,
      getCredential,
      refreshCredentialsFromRelayer,
      listDelegations,
      getDelegation,
      refreshDelegationsFromRelayer,
      cancelStoredDelegations,
      listTrackedAssets,
      listSolanaKnownAssets,
      addTrackedAsset,
      addSolanaTrackedAsset,
      removeTrackedAsset,
      closeSolanaAtaAndUntrack,
      getKnownAsset,
      resolveTrackedAsset,
      requestBalanceRefresh,
      listAssetActivity,
      recordSentActivity,
      sendTransaction,
      sendNativeTransfer,
      estimateNativeTransferFee,
      openExportPrivateKey,
      openImportPrivateKey,
      openAdvancedOptions,
      loginWithPasskey,
      createNewWalletFromUi,
    ],
  );

  return (
    <CircleContextProvider provider={circleProvider}>
      <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
    </CircleContextProvider>
  );
}
