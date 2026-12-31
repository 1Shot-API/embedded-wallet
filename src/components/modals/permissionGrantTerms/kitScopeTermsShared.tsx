import {
  EVMContractAddress,
  type IExecutionPermissionRequest,
} from "@1shotapi/ows-types";
import { useEffect, useState } from "react";
import { formatUnits, getAddress } from "viem";

import { EAssetType } from "../../../lib/types/enum/EAssetType";
import {
  formatUnixSecondsLabel,
  humanizePeriodDuration,
  humanizeStreamDuration,
  parsePeriodDurationSeconds,
  readPermissionPeriodDurationText,
  readPermissionStartText,
} from "../../../lib/utils/delegationDisplay";
import { resolveAssetIconUrl } from "../../../lib/utils/tokenIcons";
import { useWallet } from "../../../wallet/WalletProvider";

export function readTokenAddressFromData(
  data: Record<string, unknown>,
): string | null {
  const raw = data.tokenAddress ?? data.token ?? data.contractAddress;
  return typeof raw === "string" ? raw : null;
}

export function formatBigIntAmountDisplay(
  atoms: bigint | null,
  decimals: number,
  symbol: string,
): string | null {
  if (atoms === null || atoms <= 0n) return null;
  try {
    return `${formatUnits(atoms, decimals)} ${symbol}`;
  } catch {
    return null;
  }
}

export function readBigIntFromPermissionData(
  data: Record<string, unknown>,
  ...keys: string[]
): bigint | null {
  for (const key of keys) {
    const raw = data[key];
    if (typeof raw === "bigint") return raw;
    if (typeof raw === "number" && Number.isFinite(raw)) return BigInt(raw);
    if (typeof raw === "string" && raw.trim() !== "") {
      const trimmed = raw.trim();
      try {
        return trimmed.startsWith("0x") ? BigInt(trimmed) : BigInt(trimmed);
      } catch {
        continue;
      }
    }
  }
  return null;
}

export function formatPeriodWindow(data: Record<string, unknown>): string {
  const durationSeconds = parsePeriodDurationSeconds(
    readPermissionPeriodDurationText(data),
  );
  if (durationSeconds === null) return "—";
  return humanizePeriodDuration(durationSeconds);
}

export function formatStartRow(data: Record<string, unknown>): string | null {
  return formatUnixSecondsLabel(readPermissionStartText(data) || undefined);
}

export function formatStreamDurationSeconds(
  maxAmount: bigint | null,
  amountPerSecond: bigint | null,
  initialAmount: bigint | null = 0n,
): string | null {
  if (
    maxAmount === null ||
    amountPerSecond === null ||
    maxAmount <= 0n ||
    amountPerSecond <= 0n
  ) {
    return null;
  }
  const streamable = maxAmount - (initialAmount ?? 0n);
  if (streamable <= 0n) return null;
  const seconds = streamable / amountPerSecond;
  if (seconds <= 0n) return null;
  const n = Number(seconds);
  if (!Number.isFinite(n)) return null;
  return humanizeStreamDuration(n);
}

export function useErc20TokenDisplay(
  chainId: IExecutionPermissionRequest["chainId"],
  tokenAddress: string | null,
) {
  const { listTrackedAssets, getKnownAsset } = useWallet();
  const [tokenSymbol, setTokenSymbol] = useState("TOKEN");
  const [tokenDecimals, setTokenDecimals] = useState(6);
  const [tokenIconUrl, setTokenIconUrl] = useState<string | undefined>();

  useEffect(() => {
    if (!tokenAddress) return;
    let cancelled = false;
    let checksummed: `0x${string}`;
    try {
      checksummed = getAddress(tokenAddress as `0x${string}`);
    } catch {
      return;
    }

    void (async () => {
      const assets = await listTrackedAssets();
      if (cancelled) return;
      const tracked = assets.find(
        (a) =>
          a.type === EAssetType.Erc20 &&
          String(a.chainId).toLowerCase() === String(chainId).toLowerCase() &&
          getAddress(String(a.address)).toLowerCase() ===
            checksummed.toLowerCase(),
      );
      if (tracked) {
        setTokenSymbol(tracked.symbol);
        setTokenDecimals(tracked.decimals ?? 6);
        setTokenIconUrl(
          resolveAssetIconUrl(
            chainId,
            EVMContractAddress(checksummed),
            tracked.symbol,
            tracked.iconUrl,
          ),
        );
        return;
      }
      try {
        const known = await getKnownAsset(
          chainId,
          EVMContractAddress(checksummed),
        );
        if (cancelled) return;
        if (known) {
          setTokenSymbol(known.symbol);
          setTokenDecimals(known.decimals ?? 6);
          setTokenIconUrl(
            resolveAssetIconUrl(
              chainId,
              EVMContractAddress(checksummed),
              known.symbol,
              known.iconUrl,
            ),
          );
        } else {
          setTokenIconUrl(undefined);
        }
      } catch {
        if (!cancelled) setTokenIconUrl(undefined);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [chainId, getKnownAsset, listTrackedAssets, tokenAddress]);

  return { tokenSymbol, tokenDecimals, tokenIconUrl };
}
