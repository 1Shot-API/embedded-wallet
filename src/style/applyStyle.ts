import { DEFAULT_STYLE } from "./defaults";
import type { IResolvedStyle, IStyleOptions } from "./types";

export function mergeStyle(
  current: IResolvedStyle,
  patch: IStyleOptions,
): IResolvedStyle {
  return {
    theme: {
      ...current.theme,
      ...patch.theme,
    },
    copy: {
      productName: patch.copy?.productName ?? current.copy.productName,
      tagline: patch.copy?.tagline ?? current.copy.tagline,
      logoUrl: patch.copy?.logoUrl ?? current.copy.logoUrl,
      account: {
        ...current.copy.account,
        ...patch.copy?.account,
      },
      connect: {
        ...current.copy.connect,
        ...patch.copy?.connect,
      },
      walletSetup: {
        ...current.copy.walletSetup,
        ...patch.copy?.walletSetup,
      },
      passkeyName: {
        ...current.copy.passkeyName,
        ...patch.copy?.passkeyName,
      },
      personalSign: {
        ...current.copy.personalSign,
        ...patch.copy?.personalSign,
      },
      solanaSign: {
        ...current.copy.solanaSign,
        ...patch.copy?.solanaSign,
      },
      solanaSignAndSend: {
        ...current.copy.solanaSignAndSend,
        ...patch.copy?.solanaSignAndSend,
      },
      siwe: {
        ...current.copy.siwe,
        ...patch.copy?.siwe,
      },
      siws: {
        ...current.copy.siws,
        ...patch.copy?.siws,
      },
      typedData: {
        ...current.copy.typedData,
        ...patch.copy?.typedData,
      },
      sendTransaction: {
        ...current.copy.sendTransaction,
        ...patch.copy?.sendTransaction,
      },
      clearSigning: {
        ...current.copy.clearSigning,
        ...patch.copy?.clearSigning,
      },
      sendCalls: {
        ...current.copy.sendCalls,
        ...patch.copy?.sendCalls,
      },
      showCallsStatus: {
        ...current.copy.showCallsStatus,
        ...patch.copy?.showCallsStatus,
      },
      confirmTransfer: {
        ...current.copy.confirmTransfer,
        ...patch.copy?.confirmTransfer,
      },
      confirmApprove: {
        ...current.copy.confirmApprove,
        ...patch.copy?.confirmApprove,
      },
      onramp: {
        ...current.copy.onramp,
        ...patch.copy?.onramp,
      },
      transferTokens: {
        ...current.copy.transferTokens,
        ...patch.copy?.transferTokens,
      },
      sendNativeToken: {
        ...current.copy.sendNativeToken,
        ...patch.copy?.sendNativeToken,
      },
      cctpBridge: {
        ...current.copy.cctpBridge,
        ...patch.copy?.cctpBridge,
      },
      solanaBridge: {
        ...current.copy.solanaBridge,
        ...patch.copy?.solanaBridge,
      },
      grantExecutionPermission: {
        ...current.copy.grantExecutionPermission,
        ...patch.copy?.grantExecutionPermission,
      },
      grantKitScopeTerms: {
        ...current.copy.grantKitScopeTerms,
        ...patch.copy?.grantKitScopeTerms,
      },
      grantLiFiSwapPermission: {
        ...current.copy.grantLiFiSwapPermission,
        ...patch.copy?.grantLiFiSwapPermission,
      },
      grantLiFiApprovePermission: {
        ...current.copy.grantLiFiApprovePermission,
        ...patch.copy?.grantLiFiApprovePermission,
      },
      cancelDelegation: {
        ...current.copy.cancelDelegation,
        ...patch.copy?.cancelDelegation,
      },
      activateOfflinePermissions: {
        ...current.copy.activateOfflinePermissions,
        ...patch.copy?.activateOfflinePermissions,
      },
      relayerSubmit: {
        ...current.copy.relayerSubmit,
        ...patch.copy?.relayerSubmit,
      },
      paymentFee: {
        ...current.copy.paymentFee,
        ...patch.copy?.paymentFee,
      },
      passkeyPrompt: {
        unlock: {
          ...current.copy.passkeyPrompt.unlock,
          ...patch.copy?.passkeyPrompt?.unlock,
        },
        create: {
          ...current.copy.passkeyPrompt.create,
          ...patch.copy?.passkeyPrompt?.create,
        },
        sign: {
          ...current.copy.passkeyPrompt.sign,
          ...patch.copy?.passkeyPrompt?.sign,
        },
        encrypt: {
          ...current.copy.passkeyPrompt.encrypt,
          ...patch.copy?.passkeyPrompt?.encrypt,
        },
        decrypt: {
          ...current.copy.passkeyPrompt.decrypt,
          ...patch.copy?.passkeyPrompt?.decrypt,
        },
        relayerAuth: {
          ...current.copy.passkeyPrompt.relayerAuth,
          ...patch.copy?.passkeyPrompt?.relayerAuth,
        },
        walletUpgrade: {
          ...current.copy.passkeyPrompt.walletUpgrade,
          ...patch.copy?.passkeyPrompt?.walletUpgrade,
        },
        approveTransaction: {
          ...current.copy.passkeyPrompt.approveTransaction,
          ...patch.copy?.passkeyPrompt?.approveTransaction,
        },
        adjustFee: {
          ...current.copy.passkeyPrompt.adjustFee,
          ...patch.copy?.passkeyPrompt?.adjustFee,
        },
        backup: {
          ...current.copy.passkeyPrompt.backup,
          ...patch.copy?.passkeyPrompt?.backup,
        },
        exportPrivateKey: {
          ...current.copy.passkeyPrompt.exportPrivateKey,
          ...patch.copy?.passkeyPrompt?.exportPrivateKey,
        },
      },
      credentialOffer: {
        ...current.copy.credentialOffer,
        ...patch.copy?.credentialOffer,
      },
      credentialPresentation: {
        ...current.copy.credentialPresentation,
        ...patch.copy?.credentialPresentation,
      },
      credentials: {
        ...current.copy.credentials,
        ...patch.copy?.credentials,
      },
      delegations: {
        ...current.copy.delegations,
        ...patch.copy?.delegations,
      },
      balances: {
        ...current.copy.balances,
        ...patch.copy?.balances,
      },
      exportPrivateKey: {
        ...current.copy.exportPrivateKey,
        ...patch.copy?.exportPrivateKey,
      },
      importPrivateKey: {
        ...current.copy.importPrivateKey,
        ...patch.copy?.importPrivateKey,
      },
      advancedOptions: {
        ...current.copy.advancedOptions,
        ...patch.copy?.advancedOptions,
      },
      bitcoin: {
        ...current.copy.bitcoin,
        ...patch.copy?.bitcoin,
      },
      solana: {
        ...current.copy.solana,
        ...patch.copy?.solana,
      },
    },
    dark: patch.dark === undefined ? current.dark : patch.dark,
    features: {
      hideCloseBox:
        patch.features?.hideCloseBox === undefined
          ? current.features.hideCloseBox
          : patch.features.hideCloseBox,
      disableCredentials:
        patch.features?.disableCredentials === undefined
          ? current.features.disableCredentials
          : patch.features.disableCredentials,
      disableDelegations:
        patch.features?.disableDelegations === undefined
          ? current.features.disableDelegations
          : patch.features.disableDelegations,
      allowedChains:
        patch.features?.allowedChains === undefined
          ? current.features.allowedChains
          : patch.features.allowedChains.length === 0
            ? null
            : patch.features.allowedChains.map((id) => String(id)),
    },
    destinationUrl:
      patch.destinationUrl === undefined
        ? current.destinationUrl
        : normalizeDestinationUrl(patch.destinationUrl),
  };
}

/** Empty / null clears; otherwise trim. Schema validates URL shape on RPC. */
function normalizeDestinationUrl(value: string | null): string | null {
  if (value == null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function cloneDefaultStyle(): IResolvedStyle {
  return {
    ...DEFAULT_STYLE,
    theme: { ...DEFAULT_STYLE.theme },
    copy: {
      ...DEFAULT_STYLE.copy,
      account: { ...DEFAULT_STYLE.copy.account },
      connect: { ...DEFAULT_STYLE.copy.connect },
      walletSetup: { ...DEFAULT_STYLE.copy.walletSetup },
      passkeyName: { ...DEFAULT_STYLE.copy.passkeyName },
      personalSign: { ...DEFAULT_STYLE.copy.personalSign },
      solanaSign: { ...DEFAULT_STYLE.copy.solanaSign },
      solanaSignAndSend: { ...DEFAULT_STYLE.copy.solanaSignAndSend },
      siwe: { ...DEFAULT_STYLE.copy.siwe },
      siws: { ...DEFAULT_STYLE.copy.siws },
      typedData: { ...DEFAULT_STYLE.copy.typedData },
      sendTransaction: { ...DEFAULT_STYLE.copy.sendTransaction },
      clearSigning: { ...DEFAULT_STYLE.copy.clearSigning },
      sendCalls: { ...DEFAULT_STYLE.copy.sendCalls },
      showCallsStatus: { ...DEFAULT_STYLE.copy.showCallsStatus },
      confirmTransfer: { ...DEFAULT_STYLE.copy.confirmTransfer },
      confirmApprove: { ...DEFAULT_STYLE.copy.confirmApprove },
      onramp: { ...DEFAULT_STYLE.copy.onramp },
      transferTokens: { ...DEFAULT_STYLE.copy.transferTokens },
      sendNativeToken: { ...DEFAULT_STYLE.copy.sendNativeToken },
      cctpBridge: { ...DEFAULT_STYLE.copy.cctpBridge },
      solanaBridge: { ...DEFAULT_STYLE.copy.solanaBridge },
      grantExecutionPermission: {
        ...DEFAULT_STYLE.copy.grantExecutionPermission,
      },
      grantKitScopeTerms: {
        ...DEFAULT_STYLE.copy.grantKitScopeTerms,
      },
      grantLiFiSwapPermission: {
        ...DEFAULT_STYLE.copy.grantLiFiSwapPermission,
      },
      grantLiFiApprovePermission: {
        ...DEFAULT_STYLE.copy.grantLiFiApprovePermission,
      },
      cancelDelegation: { ...DEFAULT_STYLE.copy.cancelDelegation },
      activateOfflinePermissions: {
        ...DEFAULT_STYLE.copy.activateOfflinePermissions,
      },
      relayerSubmit: { ...DEFAULT_STYLE.copy.relayerSubmit },
      paymentFee: { ...DEFAULT_STYLE.copy.paymentFee },
      passkeyPrompt: {
        unlock: { ...DEFAULT_STYLE.copy.passkeyPrompt.unlock },
        create: { ...DEFAULT_STYLE.copy.passkeyPrompt.create },
        sign: { ...DEFAULT_STYLE.copy.passkeyPrompt.sign },
        encrypt: { ...DEFAULT_STYLE.copy.passkeyPrompt.encrypt },
        decrypt: { ...DEFAULT_STYLE.copy.passkeyPrompt.decrypt },
        relayerAuth: { ...DEFAULT_STYLE.copy.passkeyPrompt.relayerAuth },
        walletUpgrade: { ...DEFAULT_STYLE.copy.passkeyPrompt.walletUpgrade },
        approveTransaction: {
          ...DEFAULT_STYLE.copy.passkeyPrompt.approveTransaction,
        },
        adjustFee: { ...DEFAULT_STYLE.copy.passkeyPrompt.adjustFee },
        backup: { ...DEFAULT_STYLE.copy.passkeyPrompt.backup },
        exportPrivateKey: {
          ...DEFAULT_STYLE.copy.passkeyPrompt.exportPrivateKey,
        },
      },
      credentialOffer: { ...DEFAULT_STYLE.copy.credentialOffer },
      credentialPresentation: { ...DEFAULT_STYLE.copy.credentialPresentation },
      credentials: { ...DEFAULT_STYLE.copy.credentials },
      delegations: { ...DEFAULT_STYLE.copy.delegations },
      balances: { ...DEFAULT_STYLE.copy.balances },
      exportPrivateKey: { ...DEFAULT_STYLE.copy.exportPrivateKey },
      importPrivateKey: { ...DEFAULT_STYLE.copy.importPrivateKey },
      advancedOptions: { ...DEFAULT_STYLE.copy.advancedOptions },
      bitcoin: { ...DEFAULT_STYLE.copy.bitcoin },
      solana: { ...DEFAULT_STYLE.copy.solana },
    },
    features: {
      hideCloseBox: DEFAULT_STYLE.features.hideCloseBox,
      disableCredentials: DEFAULT_STYLE.features.disableCredentials,
      disableDelegations: DEFAULT_STYLE.features.disableDelegations,
      allowedChains: null,
    },
    destinationUrl: null,
  };
}

export function createInitialStyle(patch?: IStyleOptions): IResolvedStyle {
  return patch ? mergeStyle(cloneDefaultStyle(), patch) : cloneDefaultStyle();
}

/** Map resolved theme onto CSS variables consumed by shadcn / Tailwind. */
export function applyStyleToDocument(style: IResolvedStyle): void {
  const root = document.documentElement;
  const { theme } = style;

  root.style.setProperty("--primary", theme.primary);
  root.style.setProperty("--primary-foreground", theme.primaryForeground);
  root.style.setProperty("--background", theme.background);
  root.style.setProperty("--foreground", theme.foreground);
  root.style.setProperty("--muted", theme.muted);
  root.style.setProperty("--muted-foreground", theme.mutedForeground);
  root.style.setProperty("--border", theme.border);
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--accent-foreground", theme.accentForeground);
  root.style.setProperty("--radius", theme.radius);
  root.style.setProperty("--font-sans", theme.fontSans);

  root.classList.toggle("dark", style.dark);
}
