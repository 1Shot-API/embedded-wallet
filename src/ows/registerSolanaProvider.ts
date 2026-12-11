import {
  ChainUtils,
  ConversionUtils,
  OwsInvalidParamsError,
  SolanaAccountAddress,
  type IOpenWalletSolanaProvider,
  type ISolanaGetAccountAddressParams,
  type ISolanaSignAndSendTransactionParams,
  type ISolanaSignAndSendTransactionResult,
  type ISolanaSignInParams,
  type ISolanaSignInResult,
  type ISolanaSignMessageParams,
  type ISolanaSignMessageResult,
  type ISolanaSignTransactionParams,
  type ISolanaSignTransactionResult,
  type OWSAnalyticsEvent,
  type SolanaChainId,
  type SolanaSignature,
  type SolanaTransactionHash,
} from "@1shotapi/ows-types";
import type { OWSWallet } from "@1shotapi/ows-wallet-utils";

import { runWithAnalytics } from "../lib/implementations/utils/runWithAnalytics";
import { SIWSUtils } from "../lib/implementations/utils/SIWSUtils";
import {
  SOLANA_TX_MAX_BATCH,
  SolanaTxUtils,
  type ISolanaTxSummary,
} from "../lib/implementations/utils/SolanaTxUtils";
import type {
  ISolanaRelayService,
  ISolanaRelayWork,
} from "../lib/interfaces/business/ISolanaRelayService";
import type { ISolanaService } from "../lib/interfaces/business/ISolanaService";
import type { ISolanaRpc } from "../lib/interfaces/data/ISolanaRpc";
import type { IConfigProvider } from "../lib/interfaces/utils/IConfigProvider";
import type { IEventBus } from "../lib/interfaces/utils/IEventBus";
import type { IOWSProvider } from "../lib/interfaces/utils/IOWSProvider";
import type { ESolanaRelayBlocker } from "../lib/types/enum/ESolanaRelayBlocker";
import { SolanaRelayBlockedError } from "../lib/types/error";
import {
  SolanaSignAndSendCancelledEvent,
  SolanaSignAndSendEvent,
  SolanaSignAndSendFailedEvent,
  SolanaSignInCancelledEvent,
  SolanaSignInEvent,
  SolanaSignInFailedEvent,
  SolanaSignMessageCancelledEvent,
  SolanaSignMessageEvent,
  SolanaSignMessageFailedEvent,
  SolanaSignTransactionCancelledEvent,
  SolanaSignTransactionEvent,
  SolanaSignTransactionFailedEvent,
} from "../lib/types/events/productEvents";
import { SolanaTransactionSettledEvent } from "../lib/types/events/SolanaTransactionSettledEvent";
import { loadCachedSolanaAddress, saveCachedAddresses } from "../storage";
import { styleController } from "../style/styleController";
import type { ActiveModal } from "../wallet/modalTypes";
import { useWalletSessionStore } from "../wallet/sessionStore";

export type RegisterSolanaProviderOptions = {
  owsProvider: IOWSProvider;
  ensureReady: () => Promise<void>;
  ensureOnboardedForSigning: () => Promise<void>;
  configProvider: IConfigProvider;
  solanaRpc: ISolanaRpc;
  solanaService: ISolanaService;
  solanaRelayService: ISolanaRelayService;
  eventBus: IEventBus;
  emitAnalytics: (event: OWSAnalyticsEvent) => void;
  ask: <T>(
    build: (handlers: {
      id: string;
      resolve: (value: T) => void;
      reject: (error: unknown) => void;
    }) => ActiveModal,
  ) => Promise<T>;
};

function sessionSolanaAddress(): SolanaAccountAddress | null {
  const session = useWalletSessionStore.getState();
  const cached = session.solanaAddress;
  if (cached && cached !== SolanaAccountAddress("—")) {
    return cached;
  }
  const fromStorage = loadCachedSolanaAddress();
  if (fromStorage && fromStorage !== SolanaAccountAddress("—")) {
    session.setAddresses(session.evmAddress, fromStorage);
    return fromStorage;
  }
  return null;
}

function resolveSolanaCluster(
  requested: SolanaChainId | undefined,
): SolanaChainId {
  const sessionChainId = useWalletSessionStore.getState().chainId;
  if (!ChainUtils.isSolanaChainId(sessionChainId)) {
    throw new OwsInvalidParamsError(
      "Switch the wallet to a Solana cluster before signing Solana transactions",
    );
  }
  if (requested !== undefined && requested !== sessionChainId) {
    throw new OwsInvalidParamsError(
      `Transaction cluster ${requested} does not match wallet cluster ${sessionChainId}`,
    );
  }
  return sessionChainId;
}

/**
 * Branding-side Solana wire — connect, messages, SIWS, and transaction
 * sign / sign-and-send (submitted through the 1Shot Relayer when the user
 * pays the fee in a token, otherwise through Alchemy).
 */
export function registerSolanaProvider(
  wallet: OWSWallet,
  options: RegisterSolanaProviderOptions,
): void {
  const siwsUtils = new SIWSUtils();
  const txUtils = new SolanaTxUtils();

  const resolveAccountAddress = async (
    _params?: ISolanaGetAccountAddressParams,
  ): Promise<SolanaAccountAddress> => {
    await options.ensureReady();

    const cached = sessionSolanaAddress();
    if (cached) {
      return cached;
    }

    const signer = await options.owsProvider.getSigner();
    const address = await signer.solana.getAccountAddress();
    const session = useWalletSessionStore.getState();
    session.setAddresses(session.evmAddress, address);
    saveCachedAddresses(session.evmAddress, address);
    return address;
  };

  const buildConsentPayload = async (
    messageBytesList: readonly Uint8Array[],
    address: SolanaAccountAddress,
    chainId: SolanaChainId,
    copy: {
      simulationWarning: string;
      durableNonceWarning: string;
    },
  ): Promise<{
    summaries: ISolanaTxSummary[];
    warnings: string[];
    simulationWarning: string | null;
  }> => {
    const summaries = messageBytesList.map((bytes) => {
      const summary = txUtils.summarize(bytes);
      txUtils.assertSignable(summary, address);
      return summary;
    });

    const warnings: string[] = [];
    if (summaries.some((s) => s.hasDurableNonce)) {
      warnings.push(copy.durableNonceWarning);
    }

    let simulationWarning: string | null = null;
    for (const bytes of messageBytesList) {
      try {
        const unsignedWire = txUtils.buildWireTransaction(bytes, address, null);
        const sim = await options.solanaRpc.simulateTransaction(
          chainId,
          unsignedWire,
        );
        if (sim.err != null) {
          simulationWarning = copy.simulationWarning;
          break;
        }
      } catch {
        simulationWarning = copy.simulationWarning;
        break;
      }
    }

    return { summaries, warnings, simulationWarning };
  };

  /**
   * The host's message as the 1Shot Relayer can sponsor it. `work` is null
   * when it cannot: `blocker` says why, or is null too when the relayer does
   * not serve this chain or cannot be reached.
   */
  const buildRelayContext = async (
    chainId: SolanaChainId,
    address: SolanaAccountAddress,
    messageBytes: Uint8Array,
  ): Promise<{
    work: ISolanaRelayWork | null;
    blocker: ESolanaRelayBlocker | null;
  }> => {
    try {
      const work = await options.solanaRelayService.workFromHostMessage(
        chainId,
        address,
        messageBytes,
      );
      return { work, blocker: null };
    } catch (error: unknown) {
      return {
        work: null,
        blocker:
          error instanceof SolanaRelayBlockedError ? error.blocker : null,
      };
    }
  };

  const provider: IOpenWalletSolanaProvider = {
    getAccountAddress: resolveAccountAddress,

    async signMessage(
      params: ISolanaSignMessageParams,
    ): Promise<ISolanaSignMessageResult> {
      await options.ensureOnboardedForSigning();
      const owsWallet = await options.owsProvider.getWallet();
      const display = await owsWallet.requestDisplay();
      try {
        const { hostDomain } = await options.configProvider.getConfig();
        const started = performance.now();
        const address = await resolveAccountAddress();
        const messages = params.messages.map((encoded) =>
          ConversionUtils.base64ToBytes(encoded),
        );

        const signatures = await runWithAnalytics(
          options.emitAnalytics,
          () =>
            options.ask<SolanaSignature[]>(({ id, resolve, reject }) => ({
              id,
              kind: "solanaSign",
              address,
              messages,
              resolve,
              reject,
            })),
          {
            success: () =>
              new SolanaSignMessageEvent(
                hostDomain,
                address,
                messages.length,
                Math.round(performance.now() - started),
              ),
            cancelled: () =>
              new SolanaSignMessageCancelledEvent(
                hostDomain,
                address,
                Math.round(performance.now() - started),
              ),
            failed: (errorCode) =>
              new SolanaSignMessageFailedEvent(
                hostDomain,
                address,
                errorCode,
                Math.round(performance.now() - started),
              ),
          },
        );

        return { signatures };
      } finally {
        display.release();
      }
    },

    async signTransaction(
      params: ISolanaSignTransactionParams,
    ): Promise<ISolanaSignTransactionResult> {
      await options.ensureOnboardedForSigning();
      if (params.transactions.length === 0) {
        throw new OwsInvalidParamsError("transactions must not be empty");
      }
      if (params.transactions.length > SOLANA_TX_MAX_BATCH) {
        throw new OwsInvalidParamsError(
          `At most ${SOLANA_TX_MAX_BATCH} transactions per signTransaction request`,
        );
      }

      const owsWallet = await options.owsProvider.getWallet();
      const display = await owsWallet.requestDisplay();
      try {
        const { hostDomain } = await options.configProvider.getConfig();
        const copy = styleController.get().copy.solanaSignAndSend;
        const started = performance.now();
        const address = await resolveAccountAddress();
        const chainId = resolveSolanaCluster(undefined);
        const messageBytesList = params.transactions.map((encoded) =>
          ConversionUtils.base64ToBytes(encoded),
        );
        const { summaries, warnings, simulationWarning } =
          await buildConsentPayload(messageBytesList, address, chainId, copy);

        const signatures = await runWithAnalytics(
          options.emitAnalytics,
          () =>
            options.ask<SolanaSignature[]>(({ id, resolve, reject }) => ({
              id,
              kind: "solanaSignAndSend",
              mode: "sign",
              chainId,
              address,
              summaries,
              messageBytesList,
              warnings,
              simulationWarning,
              nativeFeeLamports: null,
              relayWork: null,
              relayBlocker: null,
              resolve: (value) => {
                if (typeof value === "string") {
                  reject(new Error("Unexpected transaction signature result"));
                  return;
                }
                resolve(value);
              },
              reject,
            })),
          {
            success: () =>
              new SolanaSignTransactionEvent(
                hostDomain,
                address,
                chainId,
                messageBytesList.length,
                Math.round(performance.now() - started),
              ),
            cancelled: () =>
              new SolanaSignTransactionCancelledEvent(
                hostDomain,
                address,
                chainId,
                Math.round(performance.now() - started),
              ),
            failed: (errorCode) =>
              new SolanaSignTransactionFailedEvent(
                hostDomain,
                address,
                chainId,
                errorCode,
                Math.round(performance.now() - started),
              ),
          },
        );

        return { signatures };
      } finally {
        display.release();
      }
    },

    async signAndSendTransaction(
      params: ISolanaSignAndSendTransactionParams,
    ): Promise<ISolanaSignAndSendTransactionResult> {
      await options.ensureOnboardedForSigning();
      const owsWallet = await options.owsProvider.getWallet();
      const display = await owsWallet.requestDisplay();
      try {
        const { hostDomain } = await options.configProvider.getConfig();
        const copy = styleController.get().copy.solanaSignAndSend;
        const started = performance.now();
        const address = await resolveAccountAddress();
        const chainId = resolveSolanaCluster(params.chainId);
        const messageBytes = ConversionUtils.base64ToBytes(params.transaction);
        const [{ summaries, warnings, simulationWarning }, relay, nativeFee] =
          await Promise.all([
            buildConsentPayload([messageBytes], address, chainId, copy),
            buildRelayContext(chainId, address, messageBytes),
            options.solanaRpc
              .getFeeForMessage(chainId, params.transaction)
              .catch(() => null),
          ]);

        let submittedSignature: SolanaTransactionHash | null = null;

        const signature = await runWithAnalytics(
          options.emitAnalytics,
          () =>
            options.ask<SolanaTransactionHash>(({ id, resolve, reject }) => ({
              id,
              kind: "solanaSignAndSend",
              mode: "signAndSend",
              chainId,
              address,
              summaries,
              messageBytesList: [messageBytes],
              warnings,
              simulationWarning,
              nativeFeeLamports: nativeFee,
              relayWork: relay.work,
              relayBlocker: relay.blocker,
              submit: (bytes, signatureBytes) =>
                options.solanaRpc.sendRawTransaction(
                  chainId,
                  txUtils.buildWireTransaction(bytes, address, signatureBytes),
                ),
              resolve: (value) => {
                if (typeof value !== "string") {
                  reject(new Error("Unexpected signature-array result"));
                  return;
                }
                // The transaction id: the relayer's signature when it
                // sponsored the transaction, otherwise the user's.
                submittedSignature = value;
                resolve(value);
              },
              reject,
            })),
          {
            success: () =>
              new SolanaSignAndSendEvent(
                hostDomain,
                address,
                chainId,
                submittedSignature!,
                Math.round(performance.now() - started),
              ),
            cancelled: () =>
              new SolanaSignAndSendCancelledEvent(
                hostDomain,
                address,
                chainId,
                Math.round(performance.now() - started),
              ),
            failed: (errorCode) =>
              new SolanaSignAndSendFailedEvent(
                hostDomain,
                address,
                chainId,
                errorCode,
                Math.round(performance.now() - started),
              ),
          },
        );

        void options.solanaService
          .confirmSignature(chainId, signature)
          .then(() => {
            options.eventBus.emit(new SolanaTransactionSettledEvent(chainId));
          })
          .catch((error: unknown) => {
            console.warn("[oneshot-wallet] Solana confirmation failed", error);
          });
        return { signature };
      } finally {
        display.release();
      }
    },

    async signIn(params?: ISolanaSignInParams): Promise<ISolanaSignInResult> {
      await options.ensureOnboardedForSigning();
      const owsWallet = await options.owsProvider.getWallet();
      const display = await owsWallet.requestDisplay();
      try {
        const { hostDomain } = await options.configProvider.getConfig();
        const started = performance.now();
        const address = await resolveAccountAddress();
        const sessionChainId = useWalletSessionStore.getState().chainId;
        const fields = siwsUtils.resolveFields({
          input: params,
          hostDomain: String(hostDomain),
          accountAddress: address,
          sessionChainId: ChainUtils.isSolanaChainId(sessionChainId)
            ? sessionChainId
            : null,
        });
        const messageBytes = siwsUtils.messageBytes(fields);
        const signedMessage = ConversionUtils.bytesToBase64(messageBytes);

        const signature = await runWithAnalytics(
          options.emitAnalytics,
          () =>
            options.ask<SolanaSignature>(({ id, resolve, reject }) => ({
              id,
              kind: "siws",
              fields,
              hostDomain,
              messageBytes,
              resolve,
              reject,
            })),
          {
            success: () =>
              new SolanaSignInEvent(
                hostDomain,
                fields.address,
                fields.domain,
                Math.round(performance.now() - started),
              ),
            cancelled: () =>
              new SolanaSignInCancelledEvent(
                hostDomain,
                fields.address,
                Math.round(performance.now() - started),
              ),
            failed: (errorCode) =>
              new SolanaSignInFailedEvent(
                hostDomain,
                fields.address,
                errorCode,
                Math.round(performance.now() - started),
              ),
          },
        );

        return {
          account: fields.address,
          signedMessage,
          signature,
        };
      } finally {
        display.release();
      }
    },
  };

  wallet.solana.register(provider);
}
