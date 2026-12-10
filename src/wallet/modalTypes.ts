import type {
  PersonalSignApprovalRequest,
  SendTransactionApprovalRequest,
  SignTypedDataApprovalRequest,
} from "@1shotapi/ows-signer-utils";
import type {
  CredentialOfferApprovalRequest,
  CredentialPresentationApprovalRequest,
  DomainString,
  EVMAccountAddress,
  EVMChainId,
  EVMContractAddress,
  EVMSignatureHex,
  EVMTransactionHash,
  IExecutionPermission,
  IExecutionPermissionRequest,
  SolanaAccountAddress,
  SolanaChainId,
  SolanaSignature,
  SolanaTransactionHash,
} from "@1shotapi/ows-types";

import type {
  ICctpBridgeModalResult,
  ICctpBridgeOpenRequest,
} from "../circle/cctpBridgeTypes";
import type { IOnrampOpenRequest } from "../circle/onrampTypes";
import type {
  ISolanaBridgeModalResult,
  ISolanaBridgeOpenRequest,
} from "../circle/solanaBridgeTypes";
import type { ISolanaTxSummary } from "../lib/implementations/utils/SolanaTxUtils";
import type { ISolanaRelayWork } from "../lib/interfaces/business/ISolanaRelayService";
import type { ITransactionWork } from "../lib/interfaces/business/ITransactionService";
import type { IClearSigningPresentation } from "../lib/types/domain/ClearSigningPresentation";
import type { IRelayerPayment } from "../lib/types/domain/RelayerPayment";
import type { IRelayerSendUiCallbacks } from "../lib/types/domain/RelayerSendUi";
import type { ISiweFields } from "../lib/types/domain/SiweFields";
import type { ISiwsFields } from "../lib/types/domain/SiwsFields";
import type { ESolanaRelayBlocker } from "../lib/types/enum/ESolanaRelayBlocker";
import type { TokenAmount } from "../lib/types/primitives";
import type { SolanaLamports } from "../lib/types/primitives/SolanaLamports";

import type { IAddAssetApprovalRequest } from "./registerAddAsset";

export type ESolanaTxConsentMode = "sign" | "signAndSend";

export type WalletSetupChoice = "login" | "create" | "import" | "cancel";

/** Friendly host ERC-20 or native-token transfer, or an ERC-20 approval. */
export interface IConfirmTransferRequest {
  domain: string;
  /** `native` is an empty-calldata ETH send. It has no token contract. */
  purpose: "transfer" | "approve" | "native";
  amount: string;
  tokenName: string;
  tokenSymbol: string;
  /** Omitted for a native transfer. */
  tokenAddress?: EVMContractAddress;
  /** Recipient of a transfer, or spender of an approval. */
  receiver: string;
  chainName: string;
  chainId: EVMChainId;
  ownerAddress: EVMAccountAddress;
  useRelayer: boolean;
  /** ExactCalldata work for unsigned fee estimate (host send payload). */
  work: ITransactionWork;
}

/** Relayer payment selection from TX confirm UI (before execute). */
export type IConfirmSendPayment = {
  /** Required when the confirm modal was opened with `useRelayer: true`. */
  paymentToken?: EVMContractAddress;
  feeAtoms?: TokenAmount;
  paymentChainId?: EVMChainId;
};

/** Relayer confirm payload after UI validation. */
export type IRelayerConfirmSendResult = {
  paymentToken: EVMContractAddress;
  feeAtoms: TokenAmount;
  /** Chain that pays the fee (may differ from the work chain). */
  paymentChainId: EVMChainId;
};

/** Result from TX confirm when canceling or selecting payment (legacy shape). */
export type IConfirmSendResult = false | IConfirmSendPayment;

/** Decoded ERC-20 or native transfer, or an ERC-20 approval, shown in place of raw calldata. */
export type ISendCallsModalTransfer = {
  /** `native` is an empty-calldata ETH send. It has no token contract. */
  purpose: "transfer" | "approve" | "native";
  /** Omitted for a native transfer. */
  tokenAddress?: EVMContractAddress;
  symbol: string;
  /** Formatted with the token decimals. An approval at or above 2^255 is "Unlimited". */
  amount: string;
  /** Recipient of a transfer, or spender of an approval. */
  recipient: string;
  iconUrl?: string;
};

/** One call shown on the EIP-5792 batch confirm modal. */
export type ISendCallsModalCall = {
  to: string;
  data: string;
  value: string;
  transfer?: ISendCallsModalTransfer;
  /** ERC-7730 rendering. Null means the registry had no descriptor for this call. */
  clearSigning?: IClearSigningPresentation | null;
};

export type ISendCallsModalRequest = {
  domain: string;
  account: EVMAccountAddress;
  chainId: EVMChainId;
  chainName: string;
  calls: ISendCallsModalCall[];
  work: ITransactionWork[];
};

export type IShowCallsStatusRequest = {
  bundleId: string;
  chainName: string;
  status: 100 | 200 | 400 | 500;
  calls: Array<Pick<ISendCallsModalCall, "to" | "data" | "value">>;
  transactionHash?: string;
};

export type GrantPermissionModalKind =
  | "grantExecutionPermission"
  | "grantErc20TransferPermission"
  | "grantErc20StreamingPermission"
  | "grantNativeTransferPermission"
  | "grantNativeStreamingPermission"
  | "grantNativePeriodTransferPermission"
  | "grantErc721TransferPermission"
  | "grantOwnershipTransferPermission"
  | "grantFunctionCallPermission"
  | "grantLiFiSwapPermission"
  | "grantLiFiApprovePermission";

/** One permission in a grant consent batch. */
export interface IGrantExecutionPermissionsBatchItem {
  request: IExecutionPermissionRequest;
  chainName: string;
  grantKind: GrantPermissionModalKind;
}

/** Host EIP-7715 grant consent — single or compound permission requests. */
export interface IGrantExecutionPermissionsBatchRequest {
  domain: string;
  items: IGrantExecutionPermissionsBatchItem[];
}

export type IGrantExecutionPermissionResult = {
  permission: IExecutionPermission;
  memo: string;
};

/** One delegation in a cancel / revoke confirm batch. */
export interface ICancelDelegationConfirmItem {
  memo: string;
  chainName: string;
  chainId: EVMChainId;
  /** ExactCalldata work for unsigned fee estimate on this chain. */
  work: ITransactionWork;
}

/** Cancel / revoke confirm (on-chain disableDelegation, possibly batched). */
export interface ICancelDelegationConfirmRequest {
  domain: string;
  ownerAddress: EVMAccountAddress;
  items: ICancelDelegationConfirmItem[];
  /**
   * When true, the modal offers “Skip onchain cancellation” (vault delete
   * only). Requires stored vault rows for every item.
   */
  allowSkipOnchain: boolean;
}

/** One-time EIP-7702 activation before an EIP-7715 grant. */
export interface IActivateOfflinePermissionsRequest {
  domain: string;
  ownerAddress: EVMAccountAddress;
  /**
   * Chains that still need EIP-7702 for this grant — requested grant chains
   * plus the USDC payment chain (usually Arc) when either needs upgrade.
   */
  upgradeChains: Array<{ chainId: EVMChainId; chainName: string }>;
  payment: IRelayerPayment;
}

export type ModalRequest =
  | {
      id: string;
      kind: "walletSetup";
      resolve: (choice: WalletSetupChoice) => void;
    }
  | {
      id: string;
      kind: "passkeyName";
      resolve: (name: string | null) => void;
    }
  | {
      id: string;
      kind: "connect";
      resolve: (approved: boolean) => void;
    }
  | {
      id: string;
      kind: "personalSign";
      request: PersonalSignApprovalRequest;
      resolve: (signature: EVMSignatureHex) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "solanaSign";
      address: SolanaAccountAddress;
      messages: readonly Uint8Array[];
      resolve: (signatures: SolanaSignature[]) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "typedData";
      request: SignTypedDataApprovalRequest;
      /** ERC-7730 rendering of the message, or `null` for the generic field tree. */
      clearSigning: IClearSigningPresentation | null;
      resolve: (signature: EVMSignatureHex) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "siwe";
      source: "typedData" | "personalSign";
      request: SignTypedDataApprovalRequest | PersonalSignApprovalRequest;
      fields: ISiweFields;
      /** Browser-attested requester; compared with `fields.domain`. */
      hostDomain: DomainString;
      resolve: (signature: EVMSignatureHex) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "siws";
      fields: ISiwsFields;
      /** Browser-attested requester; compared with `fields.domain`. */
      hostDomain: DomainString;
      messageBytes: Uint8Array;
      resolve: (signature: SolanaSignature) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "solanaSignAndSend";
      mode: ESolanaTxConsentMode;
      chainId: SolanaChainId;
      address: SolanaAccountAddress;
      summaries: readonly ISolanaTxSummary[];
      messageBytesList: readonly Uint8Array[];
      warnings: readonly string[];
      /**
       * The message failed simulation as the host built it (user pays the
       * fee in SOL). Not shown while the relayer sponsors the transaction.
       */
      simulationWarning: string | null;
      /** Network fee when paid in SOL; null for sign-only or when unknown. */
      nativeFeeLamports: SolanaLamports | null;
      /**
       * Sign-and-send only: the message as the 1Shot Relayer can sponsor it,
       * or null when it cannot (`relayBlocker` says why, unless the relayer
       * is simply unavailable).
       */
      relayWork: ISolanaRelayWork | null;
      relayBlocker: ESolanaRelayBlocker | null;
      /**
       * Sign-and-send only, fee paid in SOL: Branding attaches the signature
       * and submits via Alchemy after the passkey ceremony.
       */
      submit?: (
        messageBytes: Uint8Array,
        signatureBytes: Uint8Array,
      ) => Promise<SolanaTransactionHash>;
      resolve: (
        value: SolanaSignature[] | SolanaTransactionHash,
      ) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "sendCalls";
      request: ISendCallsModalRequest;
      execute: (
        payment: IRelayerConfirmSendResult,
        ui?: IRelayerSendUiCallbacks,
      ) => Promise<string>;
      resolve: (bundleId: string) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "showCallsStatus";
      request: IShowCallsStatusRequest;
      resolve: (value: null) => void;
    }
  | {
      id: string;
      kind: "sendTransaction";
      request: SendTransactionApprovalRequest & { useRelayer?: boolean };
      /** ERC-7730 rendering of the call, or `null` for the raw to / value / data view. */
      clearSigning: IClearSigningPresentation | null;
      execute: (
        payment: IConfirmSendPayment,
        ui?: IRelayerSendUiCallbacks,
      ) => Promise<EVMTransactionHash>;
      resolve: (hash: EVMTransactionHash) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "confirmTransfer";
      request: IConfirmTransferRequest;
      execute: (
        payment: IConfirmSendPayment,
        ui?: IRelayerSendUiCallbacks,
      ) => Promise<EVMTransactionHash>;
      resolve: (hash: EVMTransactionHash) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "credentialOffer";
      request: CredentialOfferApprovalRequest;
      resolve: (approved: boolean) => void;
    }
  | {
      id: string;
      kind: "credentialPresentation";
      request: CredentialPresentationApprovalRequest;
      resolve: (approved: boolean) => void;
    }
  | {
      id: string;
      kind: "addAsset";
      request: IAddAssetApprovalRequest;
      resolve: (approved: boolean) => void;
    }
  | {
      id: string;
      kind: "grantExecutionPermissions";
      request: IGrantExecutionPermissionsBatchRequest;
      resolve: (results: IGrantExecutionPermissionResult[]) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "activateOfflinePermissions";
      request: IActivateOfflinePermissionsRequest;
      execute: (
        payment: IRelayerConfirmSendResult,
        ui: IRelayerSendUiCallbacks,
      ) => Promise<EVMTransactionHash>;
      resolve: (hash: EVMTransactionHash) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "cancelDelegation";
      request: ICancelDelegationConfirmRequest;
      execute: (
        payment: IRelayerConfirmSendResult,
        ui: IRelayerSendUiCallbacks,
      ) => Promise<EVMTransactionHash[]>;
      /** Vault-only delete when the user skips on-chain cancel. */
      executeLocal: () => Promise<void>;
      onRegisterAwaitingConfirmation?: (notify: () => void) => void;
      resolve: (hashes: EVMTransactionHash[] | null) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "exportPrivateKey";
      resolve: () => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "importPrivateKey";
      resolve: (imported: boolean) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "advancedOptions";
      allowExport: boolean;
      resolve: (choice: AdvancedOptionsChoice) => void;
    }
  | {
      id: string;
      kind: "openCreateTab";
      createUrl: string;
      /** true when user confirms open; false when cancelled. */
      resolve: (opened: boolean) => void;
    }
  | {
      id: string;
      kind: "onramp";
      request: IOnrampOpenRequest;
      resolve: () => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "cctpBridge";
      request: ICctpBridgeOpenRequest;
      resolve: (result: ICctpBridgeModalResult) => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "bitcoinHostSign";
      title: string;
      body: string;
      network?: { name: string; testnet: boolean };
      outputs?: Array<{ address: string; amount?: string; label?: string }>;
      fee?: string;
      signerAddress?: string;
      /** Sign and broadcast. Present only when the host asked to broadcast. */
      submit?: () => Promise<string>;
      resolve: () => void;
      reject: (error: unknown) => void;
    }
  | {
      id: string;
      kind: "solanaBridge";
      request: ISolanaBridgeOpenRequest;
      resolve: (result: ISolanaBridgeModalResult) => void;
      reject: (error: unknown) => void;
    };

export type ActiveModal = ModalRequest;

export type AdvancedOptionsChoice =
  | "export"
  | "import"
  | "changeAccount"
  | "close";

let modalId = 0;

export function nextModalId(): string {
  modalId += 1;
  return `modal-${modalId}`;
}
