import {
  BITCOIN_MAINNET_CHAIN_ID,
  BITCOIN_TESTNET_CHAIN_ID,
  type BitcoinChainId,
  BitcoinSegwitAccountAddress,
  COSEPublicKey,
  CredentialId,
  EVMAccountAddress,
  SolanaAccountAddress,
} from "@1shotapi/ows-types";

import {
  ASSET_ACTIVITY_CACHE_KEY,
  DELEGATION_BINDING_IDB_KEY,
  TRACKED_ASSETS_CACHE_KEY,
  VAULT_CACHE_KEY,
  WALLET_IDB_CACHE_KEYS,
  idbClearKeys,
} from "./lib/utils/idbStringStore";
import { idbClearVaultStores } from "./lib/utils/idbVaultStore";

const WALLET_CREATED_KEY = "ows-wallet-created";
/** Public WebAuthn credential handle (not a bearer token / JWT). */
const PASSKEY_HANDLE_KEY = "ows-passkey-handle";
/**
 * Authenticator COSE public key (base64url) from create-time attestation.
 * Needed to call `/wallet/passkeys/register` — not available on later assertions.
 */
const COSE_PUBLIC_KEY_KEY = "ows-passkey-cose-public-key";
const EVM_ADDRESS_KEY = "ows-evm-address";
const SOLANA_ADDRESS_KEY = "ows-solana-address";
const BITCOIN_MAINNET_ADDRESS_KEY = "ows-bitcoin-mainnet-address";
const BITCOIN_TESTNET_ADDRESS_KEY = "ows-bitcoin-testnet-address";
/** Cached secp256k1 public key (0x-hex) so LocalAccount builds without Unlock. */
const SECP256K1_PUBLIC_KEY_KEY = "ows-secp256k1-public-key";
/** EIP-1193 eth_accounts was approved at least once (MetaMask-style reconnect). */
const ETH_ACCOUNTS_GRANTED_KEY = "ows-eth-accounts-granted";

export function isWalletCreated(): boolean {
  return localStorage.getItem(WALLET_CREATED_KEY) === "true";
}

export function clearWalletCreated(): void {
  localStorage.removeItem(WALLET_CREATED_KEY);
}

const PLACEHOLDER_EVM = EVMAccountAddress("0x0");
const PLACEHOLDER_SOLANA = SolanaAccountAddress("—");

function isUsableEvmAddress(
  address: EVMAccountAddress | undefined,
): address is EVMAccountAddress {
  return (
    address !== undefined &&
    address !== PLACEHOLDER_EVM &&
    /^0x[0-9a-fA-F]{40}$/.test(address)
  );
}

function isUsableSolanaAddress(
  address: SolanaAccountAddress | undefined,
): address is SolanaAccountAddress {
  return address !== undefined && address !== PLACEHOLDER_SOLANA;
}

/**
 * Returning-session cache: `ows-wallet-created` plus usable EVM + Solana
 * addresses. Incomplete cache (created flag without addresses) is cleared so
 * onboarding runs instead of MainPanel with placeholder `0x0`.
 */
export function reconcileCachedWalletSession(): {
  walletCreated: boolean;
  evmAddress: EVMAccountAddress | undefined;
  solanaAddress: SolanaAccountAddress | undefined;
  bitcoinMainnetAddress: BitcoinSegwitAccountAddress | undefined;
  bitcoinTestnetAddress: BitcoinSegwitAccountAddress | undefined;
} {
  const evmAddress = loadCachedEvmAddress();
  const solanaAddress = loadCachedSolanaAddress();
  const bitcoinMainnetAddress = loadCachedBitcoinAddress(
    BITCOIN_MAINNET_CHAIN_ID,
  );
  const bitcoinTestnetAddress = loadCachedBitcoinAddress(
    BITCOIN_TESTNET_CHAIN_ID,
  );
  const created = isWalletCreated();
  if (
    created &&
    (!isUsableEvmAddress(evmAddress) || !isUsableSolanaAddress(solanaAddress))
  ) {
    clearWalletCreated();
    return {
      walletCreated: false,
      evmAddress,
      solanaAddress,
      bitcoinMainnetAddress,
      bitcoinTestnetAddress,
    };
  }
  return {
    walletCreated: created,
    evmAddress,
    solanaAddress,
    bitcoinMainnetAddress,
    bitcoinTestnetAddress,
  };
}

export function loadCredentialId(): CredentialId | undefined {
  const handle = localStorage.getItem(PASSKEY_HANDLE_KEY);
  if (handle) return CredentialId(handle);
  // Migrate legacy key name (same public WebAuthn handle value).
  const legacy = localStorage.getItem("ows-credential-id");
  if (!legacy) return undefined;
  localStorage.setItem(PASSKEY_HANDLE_KEY, legacy);
  localStorage.removeItem("ows-credential-id");
  return CredentialId(legacy);
}

export function saveWalletCreated(passkeyHandle: CredentialId): void {
  localStorage.setItem(WALLET_CREATED_KEY, "true");
  localStorage.setItem(PASSKEY_HANDLE_KEY, passkeyHandle);
}

export function loadCosePublicKey(): COSEPublicKey | undefined {
  const value = localStorage.getItem(COSE_PUBLIC_KEY_KEY);
  if (!value) return undefined;
  return COSEPublicKey(value);
}

export function saveCosePublicKey(publicKey: COSEPublicKey): void {
  localStorage.setItem(COSE_PUBLIC_KEY_KEY, publicKey);
}

export function loadCachedEvmAddress(): EVMAccountAddress | undefined {
  const value = localStorage.getItem(EVM_ADDRESS_KEY);
  if (!value) {
    return undefined;
  }
  return EVMAccountAddress(value as `0x${string}`);
}

export function loadCachedSolanaAddress(): SolanaAccountAddress | undefined {
  const value = localStorage.getItem(SOLANA_ADDRESS_KEY);
  if (!value) {
    return undefined;
  }
  return SolanaAccountAddress(value);
}

export function loadCachedBitcoinAddress(
  chainId: BitcoinChainId = BITCOIN_MAINNET_CHAIN_ID,
): BitcoinSegwitAccountAddress | undefined {
  const key =
    chainId === BITCOIN_MAINNET_CHAIN_ID
      ? BITCOIN_MAINNET_ADDRESS_KEY
      : BITCOIN_TESTNET_ADDRESS_KEY;
  const value = localStorage.getItem(key);
  if (!value) {
    return undefined;
  }
  return BitcoinSegwitAccountAddress(value);
}

export function saveCachedBitcoinAddress(
  chainId: BitcoinChainId,
  address: BitcoinSegwitAccountAddress,
): void {
  const key =
    chainId === BITCOIN_MAINNET_CHAIN_ID
      ? BITCOIN_MAINNET_ADDRESS_KEY
      : BITCOIN_TESTNET_ADDRESS_KEY;
  localStorage.setItem(key, address);
}

export function saveCachedAddresses(
  evm: EVMAccountAddress,
  solana?: SolanaAccountAddress,
  bitcoinMainnet?: BitcoinSegwitAccountAddress,
  bitcoinTestnet?: BitcoinSegwitAccountAddress,
): void {
  localStorage.setItem(EVM_ADDRESS_KEY, evm);
  if (solana) {
    localStorage.setItem(SOLANA_ADDRESS_KEY, solana);
  }
  if (bitcoinMainnet) {
    localStorage.setItem(BITCOIN_MAINNET_ADDRESS_KEY, bitcoinMainnet);
  }
  if (bitcoinTestnet) {
    localStorage.setItem(BITCOIN_TESTNET_ADDRESS_KEY, bitcoinTestnet);
  }
}

export function loadAccountsPermissionGranted(): boolean {
  return localStorage.getItem(ETH_ACCOUNTS_GRANTED_KEY) === "1";
}

export function saveAccountsPermissionGranted(): void {
  localStorage.setItem(ETH_ACCOUNTS_GRANTED_KEY, "1");
}

export function clearAccountsPermissionGranted(): void {
  localStorage.removeItem(ETH_ACCOUNTS_GRANTED_KEY);
}

export function loadCachedSecp256k1PublicKey(): `0x${string}` | undefined {
  const value = localStorage.getItem(SECP256K1_PUBLIC_KEY_KEY);
  if (!value || !value.startsWith("0x")) {
    return undefined;
  }
  return value as `0x${string}`;
}

export function saveCachedSecp256k1PublicKey(publicKey: `0x${string}`): void {
  localStorage.setItem(SECP256K1_PUBLIC_KEY_KEY, publicKey);
}

export async function clearWalletStorage(): Promise<void> {
  localStorage.removeItem(WALLET_CREATED_KEY);
  localStorage.removeItem(PASSKEY_HANDLE_KEY);
  localStorage.removeItem(COSE_PUBLIC_KEY_KEY);
  localStorage.removeItem(EVM_ADDRESS_KEY);
  localStorage.removeItem(SOLANA_ADDRESS_KEY);
  localStorage.removeItem(BITCOIN_MAINNET_ADDRESS_KEY);
  localStorage.removeItem(BITCOIN_TESTNET_ADDRESS_KEY);
  localStorage.removeItem(SECP256K1_PUBLIC_KEY_KEY);
  localStorage.removeItem(ETH_ACCOUNTS_GRANTED_KEY);
  // Legacy keys from earlier passkey-public-key caching (no longer used).
  localStorage.removeItem("ows-passkey-public-key");
  localStorage.removeItem("ows-relayer-passkey-registered");
  localStorage.removeItem("ows-credential-id");
  localStorage.removeItem("ows-wallet-backup");
  // Account-scoped caches — wipe localStorage leftovers from pre-IDB migration.
  localStorage.removeItem("ows.credentials.v2");
  localStorage.removeItem(VAULT_CACHE_KEY);
  localStorage.removeItem(TRACKED_ASSETS_CACHE_KEY);
  localStorage.removeItem(ASSET_ACTIVITY_CACHE_KEY);
  localStorage.removeItem("oneshot.delegationSecret");

  try {
    await idbClearKeys(WALLET_IDB_CACHE_KEYS);
    await idbClearVaultStores();
  } catch (error: unknown) {
    console.warn("[storage] failed to clear IndexedDB wallet caches", error);
  }
}

/** Re-export for Change Account / callers that need the dbind key name. */
export { DELEGATION_BINDING_IDB_KEY };
