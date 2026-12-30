import { type OWSChainId, UriString } from "@1shotapi/ows-types";

import type { EChainNetworkType } from "../enum/EChainNetworkType";

/** Native gas / payment currency for a catalog chain. */
export interface INativeCurrency {
  name: string;
  symbol: string;
  decimals: number;
}

/**
 * Catalog entry for a network the Branding Layer can switch to.
 * `relayerUrl` is for future TX submission only — credentials/activity use
 * {@link WalletConfig.relayerBaseUrl}.
 */
export class SupportedChain {
  public constructor(
    public readonly chainId: OWSChainId,
    public readonly networkType: EChainNetworkType,
    /** Origin for public-relayer TX JSON-RPC (no trailing slash). */
    public readonly relayerUrl: UriString,
    public readonly useRelayer: boolean,
    /** Vite-resolved URL for the chain logo asset. */
    public readonly logoUrl: UriString,
    public readonly enabled: boolean,
    public readonly rpcUrl: UriString,
    public readonly label: string,
    /** Base URL for tx/address explorer links (no trailing slash). */
    public readonly blockExplorerUrl: UriString,
    public readonly cctpBridgeDestination: boolean,
    public readonly nativeCurrency: INativeCurrency,
    /** Higher weight sorts above peers within the same network type. */
    public readonly weight: number = 0,
  ) {}

  public txExplorerUrl(transactionHash: string): UriString {
    return SupportedChain.withExplorerPath(
      this.blockExplorerUrl,
      "tx",
      transactionHash,
    );
  }

  public addressExplorerUrl(address: string): UriString {
    return SupportedChain.withExplorerPath(
      this.blockExplorerUrl,
      "address",
      address,
    );
  }

  /** Insert `/kind/id` before any `?query` so Solana cluster URLs stay valid. */
  private static withExplorerPath(
    baseUrl: string,
    kind: "tx" | "address",
    id: string,
  ): UriString {
    const q = baseUrl.indexOf("?");
    if (q === -1) {
      return UriString(`${baseUrl}/${kind}/${id}`);
    }
    return UriString(`${baseUrl.slice(0, q)}/${kind}/${id}${baseUrl.slice(q)}`);
  }
}
