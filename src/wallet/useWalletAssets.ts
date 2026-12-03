import {
  type CredentialId,
  type EVMContractAddress,
  type EVMChainId,
  type SolanaAccountAddress,
  type SolanaChainId,
  type SolanaMintAddress,
  type SolanaTransactionHash,
  ChainUtils,
} from "@1shotapi/ows-types";
import { useCallback } from "react";

import type { CachedRelayerVaultRepository } from "../lib/implementations/data/CachedRelayerVaultRepository";
import type {
  ISolanaEnsureAtaResult,
  ISolanaService,
} from "../lib/interfaces/business/ISolanaService";
import type {
  ActivityOwnerAddress,
  IAssetActivityRepository,
  IKnownAssetRepository,
  IRecordSentActivityParams,
  ITrackedAssetRepository,
} from "../lib/interfaces/data";
import type { IEventBus } from "../lib/interfaces/utils";
import type {
  AssetActivity,
  KnownAsset,
  KnownAssetAddress,
  KnownAssetChainId,
  SolanaKnownAsset,
  TrackedAsset,
} from "../lib/types/domain";
import { RefreshBalanceRequestedEvent } from "../lib/types/events/RefreshBalanceRequestedEvent";
import type { TrackedAssetId } from "../lib/types/primitives";
import type { DelegationId } from "../lib/types/primitives/DelegationId";

import { useWalletSessionStore } from "./sessionStore";

export interface IAddSolanaTrackedAssetOptions {
  /** False to track the asset without creating its token account. */
  createAtaIfMissing?: boolean;
  /**
   * Replaces the wallet's own SOL-fee account creation, e.g. to send it
   * through the 1Shot Relayer.
   */
  ensureAta?: () => Promise<ISolanaEnsureAtaResult>;
}

export interface IUseWalletAssetsParams {
  credentialRepository: CachedRelayerVaultRepository;
  knownAssetRepository: IKnownAssetRepository;
  trackedAssetRepository: ITrackedAssetRepository;
  assetActivityRepository: IAssetActivityRepository;
  solanaService: ISolanaService;
  eventBus: IEventBus;
  /** Vault recover needs the Signing Layer for decryptAES256 only — not unlock. */
  awaitSignerReady: () => Promise<unknown>;
  refreshCredentialCount: () => Promise<void>;
}

export function useWalletAssets({
  credentialRepository,
  knownAssetRepository,
  trackedAssetRepository,
  assetActivityRepository,
  solanaService,
  eventBus,
  awaitSignerReady,
  refreshCredentialCount,
}: IUseWalletAssetsParams) {
  const refreshTrackedAssetCount = useCallback(async () => {
    const listed = await trackedAssetRepository.list();
    useWalletSessionStore.getState().setTrackedAssetCount(listed.length);
  }, [trackedAssetRepository]);

  const ensureVaultDecrypted = useCallback(async () => {
    await awaitSignerReady();
    await credentialRepository.ensureDecrypted();
  }, [awaitSignerReady, credentialRepository]);

  const listCredentials = useCallback(async () => {
    await ensureVaultDecrypted();
    return credentialRepository.list();
  }, [credentialRepository, ensureVaultDecrypted]);

  const getCredential = useCallback(
    async (credentialId: CredentialId) => {
      await ensureVaultDecrypted();
      return credentialRepository.get(credentialId);
    },
    [credentialRepository, ensureVaultDecrypted],
  );

  const refreshCredentialsFromRelayer = useCallback(async () => {
    // Do not call ensureReady/unlock first — that can nest unlock + recover.
    // Recover queues encrypted blobs; ensureDecrypted runs only when listing.
    await awaitSignerReady();
    await credentialRepository.refreshFromRelayer();
    await credentialRepository.ensureDecrypted();
    await refreshCredentialCount();
  }, [awaitSignerReady, credentialRepository, refreshCredentialCount]);

  const listDelegations = useCallback(async () => {
    await ensureVaultDecrypted();
    return credentialRepository.listDelegations();
  }, [credentialRepository, ensureVaultDecrypted]);

  const getDelegation = useCallback(
    async (delegationId: DelegationId) => {
      await ensureVaultDecrypted();
      return credentialRepository.getDelegation(delegationId);
    },
    [credentialRepository, ensureVaultDecrypted],
  );

  const refreshDelegationsFromRelayer = useCallback(async () => {
    await refreshCredentialsFromRelayer();
  }, [refreshCredentialsFromRelayer]);

  const listTrackedAssets = useCallback(
    async (chainId?: KnownAssetChainId) => {
      return trackedAssetRepository.list(chainId);
    },
    [trackedAssetRepository],
  );

  const listSolanaKnownAssets = useCallback(
    async (chainId: SolanaChainId): Promise<SolanaKnownAsset[]> => {
      return knownAssetRepository.listSolanaKnownAssets(chainId);
    },
    [knownAssetRepository],
  );

  const addTrackedAsset = useCallback(
    async (chainId: EVMChainId, address: EVMContractAddress) => {
      const owner = useWalletSessionStore.getState().evmAddress;
      const resolved = await knownAssetRepository.resolveForTracking(
        chainId,
        address,
        owner,
      );
      const tracked = await trackedAssetRepository.add(resolved, owner);
      await refreshTrackedAssetCount();
      return tracked;
    },
    [
      knownAssetRepository,
      refreshTrackedAssetCount,
      trackedAssetRepository,
    ],
  );

  /**
   * Catalog Solana mint → ensure ATA (user pays rent) → track with ATA fields.
   * Prefetches RelayerAuth during the create-ATA sign so tracked-assets sync
   * reuses the cached assertion (tracked assets are unencrypted).
   * No-ops (no passkey) when the mint is already tracked with an ATA.
   *
   * Pass `createAtaIfMissing: false` when Circle Forwarding (or another party)
   * creates the ATA — derive + track only; uses a cached RelayerAuth assertion
   * when present (e.g. CCTP burn prefetch).
   */
  const addSolanaTrackedAsset = useCallback(
    async (
      chainId: SolanaChainId,
      mint: SolanaMintAddress,
      options?: IAddSolanaTrackedAssetOptions,
    ) => {
      const createAtaIfMissing = options?.createAtaIfMissing !== false;
      const solOwner = useWalletSessionStore.getState().solanaAddress;
      if (!solOwner || solOwner === "—") {
        throw new Error("Solana address not available");
      }
      const listed = await trackedAssetRepository.list(chainId);
      const existing = listed.find(
        (asset) => asset.address === mint,
      );
      if (existing?.ataAddress) {
        return existing;
      }
      const resolved = await knownAssetRepository.resolveForTracking(
        chainId,
        mint,
        solOwner,
      );

      let ataAddress;
      if (createAtaIfMissing) {
        credentialRepository.armRelayerAuthPrefetch();
        try {
          const ataResult = await (options?.ensureAta
            ? options.ensureAta()
            : solanaService.ensureAta({ chainId, owner: solOwner, mint }));
          if (!ataResult.created) {
            // No Solana sign — keep any RelayerAuth assertion cached by a prior
            // ceremony (e.g. CCTP burn prefetch) for the tracked-assets sync.
            credentialRepository.clearRelayerAuthPrefetch();
          }
          ataAddress = ataResult.ataAddress;
        } catch (error: unknown) {
          credentialRepository.clearRelayerAuthPrefetch();
          throw error;
        }
      } else {
        // Derive only — do not CreateIdempotent (no second Solana passkey).
        const derived = await solanaService.recipientAtaExists(
          chainId,
          solOwner,
          mint,
        );
        ataAddress = derived.ataAddress;
      }

      const tracked = await trackedAssetRepository.add(
        resolved.withAta(ataAddress, true),
        solOwner,
      );
      await refreshTrackedAssetCount();
      return tracked;
    },
    [
      credentialRepository,
      knownAssetRepository,
      refreshTrackedAssetCount,
      solanaService,
      trackedAssetRepository,
    ],
  );

  const removeTrackedAsset = useCallback(
    async (chainId: KnownAssetChainId, address: KnownAssetAddress) => {
      await trackedAssetRepository.remove(chainId, address);
      await refreshTrackedAssetCount();
    },
    [refreshTrackedAssetCount, trackedAssetRepository],
  );

  /**
   * Close empty ATA on-chain, then untrack. RelayerAuth is prefetched on the
   * close TX sign so vault sync needs no second passkey.
   */
  const closeSolanaAtaAndUntrack = useCallback(
    async (
      chainId: SolanaChainId,
      mint: SolanaMintAddress,
      owner: SolanaAccountAddress,
      closeAta?: () => Promise<SolanaTransactionHash>,
    ) => {
      credentialRepository.armRelayerAuthPrefetch();
      try {
        await (closeAta
          ? closeAta()
          : solanaService.closeAta({ chainId, owner, mint }));
      } catch (error: unknown) {
        credentialRepository.clearRelayerAuthPrefetch();
        throw error;
      }
      await trackedAssetRepository.remove(chainId, mint);
      await refreshTrackedAssetCount();
    },
    [
      credentialRepository,
      refreshTrackedAssetCount,
      solanaService,
      trackedAssetRepository,
    ],
  );

  const getKnownAsset = useCallback(
    async (
      chainId: KnownAssetChainId,
      address: KnownAssetAddress,
    ): Promise<KnownAsset | null> => {
      return knownAssetRepository.getKnownAsset(chainId, address);
    },
    [knownAssetRepository],
  );

  const resolveTrackedAsset = useCallback(
    async (chainId: EVMChainId, address: EVMContractAddress) => {
      const owner = useWalletSessionStore.getState().evmAddress;
      const listed = await trackedAssetRepository.list(chainId);
      const existing = listed.find(
        (asset) =>
          asset.chainId === chainId && asset.address === address,
      );
      if (existing) return existing;
      const resolved = await knownAssetRepository.resolveForTracking(
        chainId,
        address,
        owner,
      );
      const tracked = await trackedAssetRepository.add(resolved, owner);
      await refreshTrackedAssetCount();
      return tracked;
    },
    [
      knownAssetRepository,
      refreshTrackedAssetCount,
      trackedAssetRepository,
    ],
  );

  const requestBalanceRefresh = useCallback(
    async (id?: TrackedAssetId, chainId?: KnownAssetChainId) => {
      eventBus.emit(new RefreshBalanceRequestedEvent(id));
      const {
        evmAddress,
        solanaAddress,
        chainId: sessionChainId,
      } = useWalletSessionStore.getState();
      try {
        if (id) {
          // Owner must match the asset family. Preferring Solana whenever a
          // Solana address exists made EVM id refreshes (AssetDetails / focus)
          // call balanceOf with a base58 owner → null → "—".
          const useSol =
            id.includes("solana:") &&
            Boolean(solanaAddress) &&
            solanaAddress !== "—";
          if (useSol) {
            await trackedAssetRepository.getBalances(solanaAddress!, { id });
          } else {
            await trackedAssetRepository.getBalances(evmAddress, { id });
          }
          return;
        }
        const scope = chainId ?? sessionChainId;
        if (ChainUtils.isSolanaChainId(scope)) {
          if (!solanaAddress || solanaAddress === "—") return;
          await trackedAssetRepository.getBalances(solanaAddress, {
            chainId: scope,
          });
          return;
        }
        if (ChainUtils.isEVMChainId(scope)) {
          await trackedAssetRepository.getBalances(evmAddress, {
            chainId: scope,
          });
        }
      } catch (error: unknown) {
        console.error("[oneshot-wallet] balance refresh failed", error);
        throw error;
      }
    },
    [eventBus, trackedAssetRepository],
  );

  const listAssetActivity = useCallback(
    async (
      owner: ActivityOwnerAddress,
      asset: TrackedAsset,
      limit?: number,
    ): Promise<AssetActivity[]> => {
      return assetActivityRepository.list({ owner, asset, limit });
    },
    [assetActivityRepository],
  );

  const recordSentActivity = useCallback(
    async (params: IRecordSentActivityParams) => {
      return assetActivityRepository.recordSent(params);
    },
    [assetActivityRepository],
  );

  return {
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
  };
}
