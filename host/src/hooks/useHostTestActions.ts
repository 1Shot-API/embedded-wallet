import type { OWSProxy } from "@1shotapi/ows-provider";
import {
  ChainUtils,
  ConversionUtils,
  DomainString,
  EVMAccountAddress,
  EVMChainId,
  HexString,
  UriString,
  type EVMTransactionHash,
  type IExecutionPermissionResponse,
  type OWSChainId,
  type SolanaChainId,
} from "@1shotapi/ows-types";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  createPublicClient,
  custom,
  encodeFunctionData,
  erc20Abi,
  formatUnits,
  getAddress,
  isAddress,
  maxUint256,
  parseUnits,
  type Address,
  type Hex,
} from "viem";

import {
  DEMO_EXECUTION_DELEGATEE,
  DEMO_LIFI_DIAMOND_BASE,
  DEMO_LIFI_QUOTE_SIGNER,
  DEMO_WETH_BASE,
  DEFAULT_HOST_CHAIN_ID,
  FOCUS_USDC_ARC,
  FOCUS_USDT_BASE,
  hostChainMeta,
  type UsdcMode,
} from "../components/hostChains";
import {
  BRIDGE_SESSION_SOURCE,
  chainIdToNumber,
  type BridgeSpeedOption,
} from "../constants/bridgeDemo";
import {
  buildSiwePersonalMessage,
  buildSiweTypedData,
  defaultTypedDataJsonForChain,
  parseTypedDataJson,
  permit2TypedDataJsonForChain,
  randomSiweNonce,
  syncDemoTypedDataChainId,
  type SignMode,
} from "../constants/signDemo";
import {
  buildDemoSolTransferWire,
  DEMO_SOL_TRANSFER_LAMPORTS,
  ensureOwsSolanaConnected,
  standardSignAndSendDemo,
  standardSignTransactionDemo,
} from "../constants/solanaTxDemo";
import { mergeConfigurePayload } from "../styleForm";

const USDC_DECIMALS = 6;

/** Ten USDC in atoms (6 decimals), as hex for EIP-7715 periodAmount. */
const TEN_USDC_ATOMS_HEX = HexString(`0x${(10_000_000).toString(16)}`);
/** ~10 USDC / day in atoms/sec (6 decimals). */
const STREAM_AMOUNT_PER_SECOND_HEX = HexString(
  `0x${Math.floor(10_000_000 / 86_400).toString(16)}`,
);

const BASE_CHAIN_ID = "0x2105";
const BASE_SEPOLIA_CHAIN_ID = "0x14a34";

type SessionGrant = {
  id: string;
  response: IExecutionPermissionResponse;
};

function truncateHex(value: string, head = 10, tail = 6): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

function grantSummary(response: IExecutionPermissionResponse): string {
  const permissionType = response.permission.type;
  const chain = String(response.chainId);
  const to = truncateHex(String(response.to));
  return `${permissionType} · ${chain} · to ${to}`;
}

/** Normalize EIP-1193 / session chain ids (EVM hex/decimal or Bitcoin sentinels). */
function normalizeHostChainId(value: string): OWSChainId {
  if (ChainUtils.isBitcoinChainId(value)) {
    return ChainUtils.asBitcoinChainId(value);
  }
  if (ChainUtils.isSolanaChainId(value)) {
    return ChainUtils.asSolanaChainId(value);
  }
  return ChainUtils.asEVMChainId(`0x${BigInt(value).toString(16)}`);
}

async function resolveAccount(proxy: OWSProxy): Promise<EVMAccountAddress> {
  let accounts = await proxy.ethereum.request({ method: "eth_accounts" });
  if (accounts.length === 0) {
    accounts = await proxy.ethereum.request({
      method: "eth_requestAccounts",
    });
  }
  const account = accounts[0];
  if (!account) {
    throw new Error("No account returned from wallet");
  }
  return account;
}

function buildSiweParams(
  account: EVMAccountAddress,
  chainIdHex: string,
): {
  domain: string;
  address: string;
  uri: string;
  chainId: number;
  nonce: string;
} {
  return {
    domain: window.location.host,
    address: String(account),
    uri: window.location.origin,
    chainId: Number(BigInt(chainIdHex)),
    nonce: randomSiweNonce(),
  };
}

export interface IUseHostTestActionsParams {
  proxyRef: RefObject<OWSProxy | null>;
  lastStyleRef: RefObject<Record<string, unknown> | null>;
}

export function useHostTestActions({
  proxyRef,
  lastStyleRef,
}: IUseHostTestActionsParams) {
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string>(DEFAULT_HOST_CHAIN_ID);
  const [message, setMessage] = useState("Hello from 1Shot Wallet");
  const [signMode, setSignMode] = useState<SignMode>("message");
  const [typedDataJson, setTypedDataJson] = useState(() =>
    defaultTypedDataJsonForChain(DEFAULT_HOST_CHAIN_ID),
  );
  const [usdcMode, setUsdcMode] = useState<UsdcMode>("balance");
  const [usdcDestination, setUsdcDestination] = useState("");
  const [usdcAmount, setUsdcAmount] = useState("");
  /** Approve mode token override; empty ⇒ the session chain's catalog USDC. */
  const [usdcApproveToken, setUsdcApproveToken] = useState("");
  const [bridgeSourceChainId, setBridgeSourceChainId] = useState(
    BRIDGE_SESSION_SOURCE,
  );
  const [bridgeDestinationChainId, setBridgeDestinationChainId] = useState("");
  const [bridgeAmount, setBridgeAmount] = useState("");
  const [bridgeSpeed, setBridgeSpeed] = useState<BridgeSpeedOption | "">("");
  const [status, setStatus] = useState("Connecting to wallet…");
  const [statusIsError, setStatusIsError] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const [usdcOutput, setUsdcOutput] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [txExplorerUrl, setTxExplorerUrl] = useState<string | null>(null);
  const [walletVisible, setWalletVisible] = useState(false);
  const [sessionGrants, setSessionGrants] = useState<SessionGrant[]>([]);
  const [delegationsOutput, setDelegationsOutput] = useState<string | null>(
    null,
  );
  const grantSeqRef = useRef(0);

  const reportStatus = useCallback((next: string, isError = false) => {
    setStatus(next);
    setStatusIsError(isError);
  }, []);

  const clearUsdcOutputs = useCallback(() => {
    setUsdcOutput(null);
    setTxHash(null);
    setTxExplorerUrl(null);
  }, []);

  const refreshChainFromWallet = useCallback(
    async (proxy: OWSProxy): Promise<OWSChainId> => {
      // Session chain (EVM or Bitcoin) — `eth_chainId` cannot represent Bitcoin.
      const result = (await proxy.rpc("getChainId")) as { chainId?: unknown };
      const next = normalizeHostChainId(String(result?.chainId ?? ""));
      setChainId(String(next));
      return next;
    },
    [],
  );

  useEffect(() => {
    if (!ready) return;
    const proxy = proxyRef.current;
    if (!proxy) return;

    const onChainChanged = (next: unknown) => {
      try {
        setChainId(normalizeHostChainId(String(next)));
      } catch (error) {
        console.error("[oneshot-wallet-host] chainChanged failed", error);
      }
    };
    const onAccountsChanged = (accounts: unknown) => {
      if (!Array.isArray(accounts)) return;
      const first = accounts[0];
      setAccount(first == null ? null : String(first));
    };

    proxy.ethereum.on("chainChanged", onChainChanged);
    proxy.ethereum.on("accountsChanged", onAccountsChanged);
    return () => {
      proxy.ethereum.removeListener("chainChanged", onChainChanged);
      proxy.ethereum.removeListener("accountsChanged", onAccountsChanged);
    };
  }, [ready, proxyRef]);

  useEffect(() => {
    setTypedDataJson((prev) =>
      syncDemoTypedDataChainId(prev, chainId, hostChainMeta(chainId)?.usdc),
    );
    setUsdcApproveToken("");
  }, [chainId]);

  useEffect(() => {
    if (ChainUtils.isSolanaChainId(chainId) && signMode === "typedData") {
      setSignMode("message");
    }
  }, [chainId, signMode]);

  const handleSignModeChange = useCallback(
    (mode: SignMode) => {
      if (ChainUtils.isSolanaChainId(chainId) && mode === "typedData") {
        return;
      }
      setSignMode(mode);
      if (mode === "typedData") {
        setTypedDataJson(defaultTypedDataJsonForChain(chainId));
        reportStatus("EIP-712 demo typed data loaded — click Sign to approve.");
      }
    },
    [chainId, reportStatus],
  );

  const resolveAndStoreAccount = useCallback(
    async (proxy: OWSProxy): Promise<EVMAccountAddress> => {
      const next = await resolveAccount(proxy);
      setAccount(String(next));
      return next;
    },
    [],
  );

  const handleConnect = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    reportStatus("Requesting accounts…");
    void (async () => {
      try {
        const accounts = await proxy.ethereum.request({
          method: "eth_requestAccounts",
        });
        const next = accounts[0];
        if (!next) {
          throw new Error("No account returned from wallet");
        }
        setAccount(String(next));
        reportStatus(`Connected as ${next}`);
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "Connect failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleChainChange = (next: string) => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    clearUsdcOutputs();
    void (async () => {
      try {
        // Custom RPC accepts EVM hex and Bitcoin `Bitcoin` / `BitcoinTestnet`
        // (EIP-1193 is hex-only).
        await proxy.rpc("switchChain", { chainId: next });
        setChainId(next);
        reportStatus(`Switched to ${next}`);
      } catch (error) {
        await refreshChainFromWallet(proxy).catch(() => undefined);
        reportStatus(
          error instanceof Error ? error.message : "Chain switch failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleRefreshChain = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    void (async () => {
      try {
        const next = await refreshChainFromWallet(proxy);
        reportStatus(`Chain synced: ${next}`);
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "Failed to refresh chain",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleGetBitcoinBalance = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    const btcChainId = ChainUtils.isBitcoinChainId(chainId)
      ? ChainUtils.asBitcoinChainId(chainId)
      : "Bitcoin";
    reportStatus(`Fetching Bitcoin balance (${btcChainId})…`);
    void (async () => {
      try {
        const result = (await proxy.rpc("getBitcoinBalance", {
          chainId: btcChainId,
        })) as {
          chainId?: string;
          address?: string;
          confirmed?: string;
          unconfirmed?: string;
        };
        reportStatus(
          `BTC ${result.chainId ?? btcChainId}: confirmed=${result.confirmed ?? "?"} unconfirmed=${result.unconfirmed ?? "?"} @ ${result.address ?? "?"}`,
        );
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "getBitcoinBalance failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleUsdcModeChange = (next: UsdcMode) => {
    setUsdcMode(next);
    clearUsdcOutputs();
  };

  const handleSign = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;

    if (signMode === "message") {
      const trimmed = message.trim();
      if (!trimmed) {
        reportStatus("Enter a message to sign.", true);
        return;
      }

      setBusy(true);
      setSignature(null);

      if (ChainUtils.isSolanaChainId(chainId)) {
        reportStatus("Calling proxy.solana.signMessage…");
        void (async () => {
          try {
            const bytes = new TextEncoder().encode(trimmed);
            const result = await proxy.solana.signMessage({
              messages: [ConversionUtils.bytesToBase64(bytes)],
            });
            setSignature(result.signatures.join("\n"));
            reportStatus("Solana message signed");
          } catch (error) {
            reportStatus(
              error instanceof Error
                ? error.message
                : "Solana signMessage failed",
              true,
            );
          } finally {
            setBusy(false);
          }
        })();
        return;
      }

      reportStatus("Requesting accounts…");

      void (async () => {
        try {
          const account = await resolveAndStoreAccount(proxy);
          reportStatus("Approve the passkey prompt to sign…");
          const nextSignature = await proxy.ethereum.request({
            method: "personal_sign",
            params: [trimmed, account],
          });
          setSignature(nextSignature);
          reportStatus(`Signed as ${account}`);
        } catch (error) {
          reportStatus(
            error instanceof Error ? error.message : "Signing failed",
            true,
          );
        } finally {
          setBusy(false);
        }
      })();
      return;
    }

    let typedData: Record<string, unknown>;
    try {
      typedData = parseTypedDataJson(typedDataJson);
    } catch (error) {
      reportStatus(
        error instanceof Error ? error.message : "Invalid typed data JSON.",
        true,
      );
      return;
    }

    setBusy(true);
    setSignature(null);
    reportStatus("Requesting accounts…");

    void (async () => {
      try {
        const account = await resolveAndStoreAccount(proxy);
        reportStatus("Approve the passkey prompt to sign…");
        const nextSignature = await proxy.ethereum.request({
          method: "eth_signTypedData_v4",
          params: [account, typedData],
        });
        setSignature(nextSignature);
        reportStatus(`Signed as ${account}`);
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "Signing failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleSolanaSignAndSend = () => {
    const proxy = proxyRef.current;
    if (!proxy || !ChainUtils.isSolanaChainId(chainId)) return;
    setBusy(true);
    setSignature(null);
    setTxHash(null);
    reportStatus("Building Solana transfer via Wallet Standard…");
    void (async () => {
      try {
        const accountInfo = await ensureOwsSolanaConnected();
        setAccount(accountInfo.address);
        const wire = await buildDemoSolTransferWire({
          chainId: chainId as SolanaChainId,
          from: accountInfo.address,
        });
        reportStatus(
          `Approve sign & send (${DEMO_SOL_TRANSFER_LAMPORTS} lamports to self)…`,
        );
        const signature = await standardSignAndSendDemo({
          chainId: chainId as SolanaChainId,
          accountAddress: accountInfo.address,
          wireTransaction: wire,
        });
        setSignature(signature);
        setTxHash(signature);
        reportStatus(`Solana transaction submitted: ${signature}`);
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "Solana signAndSendTransaction failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleSolanaSignTransaction = () => {
    const proxy = proxyRef.current;
    if (!proxy || !ChainUtils.isSolanaChainId(chainId)) return;
    setBusy(true);
    setSignature(null);
    reportStatus("Building Solana transfer for signTransaction…");
    void (async () => {
      try {
        const accountInfo = await ensureOwsSolanaConnected();
        setAccount(accountInfo.address);
        const wire = await buildDemoSolTransferWire({
          chainId: chainId as SolanaChainId,
          from: accountInfo.address,
        });
        reportStatus("Approve sign transaction (no submit)…");
        const signedWireBase64 = await standardSignTransactionDemo({
          accountAddress: accountInfo.address,
          wireTransaction: wire,
        });
        setSignature(signedWireBase64);
        reportStatus(
          "Solana transaction signed (Host holds wire; not submitted)",
        );
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "Solana signTransaction failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleLoadSiwe = () => {
    if (ChainUtils.isSolanaChainId(chainId)) {
      const proxy = proxyRef.current;
      if (!proxy) return;
      setBusy(true);
      setSignature(null);
      reportStatus("Requesting Solana sign-in (SIWS)…");
      void (async () => {
        try {
          const result = await proxy.solana.signIn({
            domain: DomainString(window.location.host),
            uri: UriString(window.location.origin),
            chainId: chainId as SolanaChainId,
            nonce: randomSiweNonce(),
            statement: "Sign in with Solana to the host playground.",
          });
          setAccount(String(result.account));
          setSignature(String(result.signature));
          reportStatus(`SIWS signed as ${result.account}`);
        } catch (error) {
          reportStatus(
            error instanceof Error ? error.message : "SIWS failed",
            true,
          );
        } finally {
          setBusy(false);
        }
      })();
      return;
    }

    const address = account ?? "0x0000000000000000000000000000000000000001";
    const params = buildSiweParams(
      EVMAccountAddress(address as `0x${string}`),
      chainId,
    );
    if (signMode === "message") {
      setMessage(buildSiwePersonalMessage(params));
      reportStatus(
        "Loaded SIWE personal_sign message — click Sign to approve.",
      );
      return;
    }
    setTypedDataJson(JSON.stringify(buildSiweTypedData(params), null, 2));
    reportStatus("Loaded SIWE typed data — click Sign to approve.");
  };

  const handleCheckUsdcBalance = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    const meta = hostChainMeta(chainId);
    if (!meta?.usdc) {
      reportStatus("USDC is not configured for this chain.", true);
      clearUsdcOutputs();
      return;
    }

    setBusy(true);
    clearUsdcOutputs();
    reportStatus("Reading USDC balance…");

    void (async () => {
      try {
        const token = getAddress(meta.usdc) as Address;
        const account = await resolveAndStoreAccount(proxy);
        const owner = getAddress(account) as Address;
        const client = createPublicClient({
          transport: custom(proxy.ethereum),
        });

        const [name, symbol, balance, decimals] = await Promise.all([
          client.readContract({
            address: token,
            abi: erc20Abi,
            functionName: "name",
          }),
          client.readContract({
            address: token,
            abi: erc20Abi,
            functionName: "symbol",
          }),
          client.readContract({
            address: token,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [owner],
          }),
          client.readContract({
            address: token,
            abi: erc20Abi,
            functionName: "decimals",
          }),
        ]);

        setUsdcOutput(
          [
            `Contract: ${token}`,
            `Account:  ${owner}`,
            `Name:     ${name}`,
            `Symbol:   ${symbol}`,
            `Balance:  ${formatUnits(balance, decimals)} ${symbol}`,
            `Raw:      ${balance.toString()}`,
          ].join("\n"),
        );
        reportStatus(
          `Balance for ${symbol}: ${formatUnits(balance, decimals)}`,
        );
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "Failed to read USDC balance",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleSendUsdc = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    const meta = hostChainMeta(chainId);
    if (!meta?.usdc) {
      reportStatus("USDC is not configured for this chain.", true);
      clearUsdcOutputs();
      return;
    }

    const destinationRaw = usdcDestination.trim();
    if (!isAddress(destinationRaw)) {
      reportStatus("Enter a valid destination address.", true);
      clearUsdcOutputs();
      return;
    }

    let amount: bigint;
    try {
      amount = parseUnits(usdcAmount.trim(), USDC_DECIMALS);
    } catch {
      reportStatus("Enter a valid USDC amount.", true);
      clearUsdcOutputs();
      return;
    }
    if (amount <= 0n) {
      reportStatus("Amount must be greater than zero.", true);
      clearUsdcOutputs();
      return;
    }

    setBusy(true);
    clearUsdcOutputs();
    reportStatus("Preparing USDC transfer…");

    void (async () => {
      try {
        const account = await resolveAndStoreAccount(proxy);
        const to = getAddress(destinationRaw) as Address;
        const data = encodeFunctionData({
          abi: erc20Abi,
          functionName: "transfer",
          args: [to, amount],
        }) as Hex;
        const activeChainId = EVMChainId(chainId as `0x${string}`);

        reportStatus("Approve the transaction in the wallet…");
        const hash = (await proxy.ethereum.request({
          method: "eth_sendTransaction",
          params: [
            {
              from: account,
              to: EVMAccountAddress(meta.usdc as `0x${string}`),
              data: HexString(data),
              value: HexString("0x0"),
              chainId: activeChainId,
            },
          ],
        })) as EVMTransactionHash;

        setUsdcOutput(`Transaction hash:\n${hash}`);
        setTxHash(hash);
        setTxExplorerUrl(`${meta.blockExplorerUrl}/tx/${hash}`);
        reportStatus(`USDC sent. Hash ${hash}`);
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "Failed to send USDC",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleSendCalls = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    const meta = hostChainMeta(chainId);
    if (!meta?.usdc) {
      reportStatus("USDC is not configured for this chain.", true);
      clearUsdcOutputs();
      return;
    }

    const destinationRaw = usdcDestination.trim();
    if (!isAddress(destinationRaw)) {
      reportStatus("Enter a valid destination address.", true);
      clearUsdcOutputs();
      return;
    }

    let amount: bigint;
    try {
      amount = parseUnits(usdcAmount.trim(), USDC_DECIMALS);
    } catch {
      reportStatus("Enter a valid USDC amount.", true);
      clearUsdcOutputs();
      return;
    }
    if (amount <= 0n) {
      reportStatus("Amount must be greater than zero.", true);
      clearUsdcOutputs();
      return;
    }

    setBusy(true);
    clearUsdcOutputs();
    reportStatus("Preparing a two-call batch…");

    void (async () => {
      try {
        const account = await resolveAndStoreAccount(proxy);
        const to = getAddress(destinationRaw) as Address;
        const token = EVMAccountAddress(meta.usdc as `0x${string}`);
        const activeChainId = ChainUtils.asEVMChainId(
          `0x${BigInt(chainId).toString(16)}`,
        );
        const encodeTransfer = (value: bigint) =>
          encodeFunctionData({
            abi: erc20Abi,
            functionName: "transfer",
            args: [to, value],
          });

        const sent = (await proxy.ethereum.request({
          method: "wallet_sendCalls",
          params: [
            {
              version: "2.0.0",
              from: account,
              chainId: activeChainId,
              atomicRequired: false,
              calls: [
                {
                  to: token,
                  data: HexString(encodeTransfer(amount)),
                  value: HexString("0x0"),
                },
                {
                  to: token,
                  data: HexString(encodeTransfer(0n)),
                  value: HexString("0x0"),
                },
              ],
            },
          ],
        })) as { id: string };

        setUsdcOutput(`Bundle id:\n${sent.id}\n\nWaiting for status…`);
        reportStatus(`Batch accepted. Id ${sent.id}`);

        let last = "";
        for (let attempt = 0; attempt < 20; attempt += 1) {
          const status = await proxy.ethereum.request({
            method: "wallet_getCallsStatus",
            params: [sent.id],
          });
          last = JSON.stringify(status, null, 2);
          setUsdcOutput(`Bundle id:\n${sent.id}\n\n${last}`);
          const code =
            status && typeof status === "object" && "status" in status
              ? Number((status as { status: number }).status)
              : 0;
          if (code === 200 || code === 400 || code === 500) {
            reportStatus(`Batch status ${code}`);
            return;
          }
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
        reportStatus("Batch still pending. Poll wallet_getCallsStatus again.");
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "Failed to send calls",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleApproveUsdc = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    const meta = hostChainMeta(chainId);
    const tokenRaw = usdcApproveToken.trim() || meta?.usdc || "";
    if (!isAddress(tokenRaw)) {
      reportStatus(
        meta?.usdc
          ? "Enter a valid token contract address."
          : "USDC is not configured for this chain — enter a token contract.",
        true,
      );
      clearUsdcOutputs();
      return;
    }
    const spenderRaw = usdcDestination.trim();
    if (!isAddress(spenderRaw)) {
      reportStatus("Enter a valid spender address.", true);
      clearUsdcOutputs();
      return;
    }
    const amountRaw = usdcAmount.trim();
    if (amountRaw === "") {
      reportStatus('Enter an amount (0 revokes, "max" is unlimited).', true);
      clearUsdcOutputs();
      return;
    }

    setBusy(true);
    clearUsdcOutputs();
    reportStatus("Preparing approve…");

    void (async () => {
      try {
        const account = await resolveAndStoreAccount(proxy);
        const token = getAddress(tokenRaw) as Address;
        let amount: bigint;
        if (amountRaw.toLowerCase() === "max") {
          amount = maxUint256;
        } else {
          const decimals = await createPublicClient({
            transport: custom(proxy.ethereum),
          }).readContract({
            address: token,
            abi: erc20Abi,
            functionName: "decimals",
          });
          try {
            amount = parseUnits(amountRaw, decimals);
          } catch {
            throw new Error("Enter a valid amount.");
          }
        }
        const data = encodeFunctionData({
          abi: erc20Abi,
          functionName: "approve",
          args: [getAddress(spenderRaw) as Address, amount],
        }) as Hex;

        reportStatus("Approve the transaction in the wallet…");
        const hash = (await proxy.ethereum.request({
          method: "eth_sendTransaction",
          params: [
            {
              from: account,
              to: EVMAccountAddress(token),
              data: HexString(data),
              value: HexString("0x0"),
              chainId: EVMChainId(chainId as `0x${string}`),
            },
          ],
        })) as EVMTransactionHash;

        setUsdcOutput(`Transaction hash:
${hash}`);
        setTxHash(hash);
        if (meta) {
          setTxExplorerUrl(`${meta.blockExplorerUrl}/tx/${hash}`);
        }
        reportStatus(`Approve sent. Hash ${hash}`);
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "Failed to send approve",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleLoadPermit2TypedData = () => {
    if (!chainId.startsWith("0x")) return;
    setSignMode("typedData");
    setTypedDataJson(
      permit2TypedDataJsonForChain(chainId, hostChainMeta(chainId)?.usdc),
    );
    reportStatus(
      "Permit2 PermitSingle loaded (in the ERC-7730 registry) — click Sign to see clear signing.",
    );
  };

  const handleUsdcAction = () => {
    if (usdcMode === "send") {
      handleSendUsdc();
    } else if (usdcMode === "approve") {
      handleApproveUsdc();
    } else {
      handleCheckUsdcBalance();
    }
  };

  const handleToggleWallet = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;

    if (walletVisible) {
      proxy.hideWallet();
      setWalletVisible(false);
      reportStatus("Wallet panel hidden.");
      return;
    }

    proxy.showWallet();
    setWalletVisible(true);
    reportStatus(
      "Wallet panel shown. Use Hide Wallet or the wallet menu to close.",
    );
  };

  const handleApplyStyle = async (
    options: Record<string, unknown>,
    applyOptions?: { replace?: boolean },
  ) => {
    const merged = applyOptions?.replace
      ? options
      : mergeConfigurePayload(lastStyleRef.current, options);
    lastStyleRef.current = merged;
    const proxy = proxyRef.current;
    if (!proxy) {
      throw new Error("Wallet not connected");
    }
    await proxy.rpc("configure", merged);
  };

  const handleFocusUsdcArc = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    reportStatus("Focusing wallet on Arc USDC…");
    void (async () => {
      try {
        await proxy.rpc("focusWallet", {
          chainId: FOCUS_USDC_ARC.chainId,
          assetAddress: FOCUS_USDC_ARC.assetAddress,
        });
        setChainId(FOCUS_USDC_ARC.chainId);
        proxy.showWallet();
        setWalletVisible(true);
        reportStatus("Wallet focused on USDC (Arc).");
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "focusWallet failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleFocusUsdtBase = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    reportStatus("Focusing wallet on Base USDT…");
    void (async () => {
      try {
        await proxy.rpc("focusWallet", {
          chainId: FOCUS_USDT_BASE.chainId,
          assetAddress: FOCUS_USDT_BASE.assetAddress,
        });
        setChainId(FOCUS_USDT_BASE.chainId);
        proxy.showWallet();
        setWalletVisible(true);
        reportStatus("Wallet focused on Tether (Base).");
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "focusWallet failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleUnfocusWallet = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    reportStatus("Restoring general wallet mode…");
    void (async () => {
      try {
        await proxy.rpc("unfocusWallet");
        reportStatus("Wallet restored to general mode.");
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "unfocusWallet failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleAddAsset = (params: {
    chainId: string;
    assetAddress: string;
    iconUrl?: string;
  }) => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    const iconHint = params.iconUrl ? " (with icon)" : "";
    reportStatus(`Requesting addAsset${iconHint}…`);
    void (async () => {
      try {
        await proxy.rpc("addAsset", {
          chainId: params.chainId,
          assetAddress: params.assetAddress,
          ...(params.iconUrl ? { iconUrl: params.iconUrl } : {}),
        });
        proxy.showWallet();
        setWalletVisible(true);
        reportStatus("Asset added to tracked assets.");
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "addAsset failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleOnramp = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    reportStatus("Opening onramp…");
    void (async () => {
      try {
        await proxy.rpc("onramp", {});
        proxy.showWallet();
        setWalletVisible(true);
        reportStatus("Onramp closed.");
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "onramp failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleBridge = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    const trimmedAmount = bridgeAmount.trim();
    const params: Record<string, string | number> = {};
    if (trimmedAmount) params.amount = trimmedAmount;
    if (bridgeSourceChainId !== BRIDGE_SESSION_SOURCE) {
      params.sourceChainId = chainIdToNumber(bridgeSourceChainId);
    }
    if (bridgeDestinationChainId) {
      params.destinationChainId = chainIdToNumber(bridgeDestinationChainId);
    }
    if (bridgeSpeed) {
      params.speed = bridgeSpeed;
    }
    const paramSummary = Object.keys(params).length
      ? ` (${Object.entries(params)
          .map(([key, value]) => `${key}=${value}`)
          .join(", ")})`
      : "";
    reportStatus(`Opening CCTP bridge${paramSummary}…`);
    void (async () => {
      try {
        await proxy.rpc("bridge", params);
        proxy.showWallet();
        setWalletVisible(true);
        reportStatus("Bridge closed.");
      } catch (error) {
        reportStatus(
          error instanceof Error ? error.message : "bridge failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleRequestDelegation = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    setDelegationsOutput(null);
    reportStatus("Requesting EIP-7715 execution permissions…");
    void (async () => {
      try {
        proxy.showWallet();
        setWalletVisible(true);
        const account = await resolveAndStoreAccount(proxy);
        const activeChain = await refreshChainFromWallet(proxy);
        if (!ChainUtils.isEVMChainId(activeChain)) {
          throw new Error(
            `EIP-7715 grants require an EVM chain (got ${activeChain}). Switch to a listed chain.`,
          );
        }
        const meta = hostChainMeta(String(activeChain));
        if (!meta) {
          throw new Error(
            `No USDC fixture for chain ${activeChain}. Switch to a listed chain.`,
          );
        }
        const baseSepoliaMeta = hostChainMeta(BASE_SEPOLIA_CHAIN_ID);
        if (!baseSepoliaMeta) {
          throw new Error("Missing Base Sepolia USDC fixture.");
        }
        const responses = await proxy.ethereum.request({
          method: "wallet_requestExecutionPermissions",
          params: [
            {
              chainId: activeChain,
              from: account,
              to: EVMAccountAddress(DEMO_EXECUTION_DELEGATEE),
              permission: {
                type: "erc20-token-periodic",
                isAdjustmentAllowed: true,
                data: {
                  tokenAddress: meta.usdc,
                  periodAmount: TEN_USDC_ATOMS_HEX,
                  periodDuration: 86_400,
                },
              },
              // Stacked host rule — exercises appended-rule grant UX.
              rules: [
                {
                  type: "allowedTargets",
                  data: {
                    targets: ["0x3e6a2f0CBA03d293B54c9fCF354948903007a798"],
                  },
                },
              ],
            },
            {
              chainId: EVMChainId(BASE_SEPOLIA_CHAIN_ID),
              from: account,
              to: EVMAccountAddress(DEMO_EXECUTION_DELEGATEE),
              permission: {
                type: "erc20-streaming",
                isAdjustmentAllowed: true,
                data: {
                  tokenAddress: baseSepoliaMeta.usdc,
                  initialAmount: "0x0",
                  maxAmount: TEN_USDC_ATOMS_HEX,
                  amountPerSecond: STREAM_AMOUNT_PER_SECOND_HEX,
                },
              },
            },
          ],
        });
        const next: SessionGrant[] = responses.map((response) => {
          grantSeqRef.current += 1;
          return {
            id: `grant-${grantSeqRef.current}`,
            response,
          };
        });
        setSessionGrants((prev) => [...next, ...prev]);
        reportStatus(
          next.length === 1
            ? "Permission granted (kept in memory)."
            : `${next.length} permissions granted (kept in memory).`,
        );
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "requestExecutionPermissions failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleRequestLiFiDelegation = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    setDelegationsOutput(null);
    reportStatus("Requesting LiFi EIP-7715 permissions (approve + swap)…");
    void (async () => {
      try {
        proxy.showWallet();
        setWalletVisible(true);
        const account = await resolveAndStoreAccount(proxy);
        const activeChain = await refreshChainFromWallet(proxy);
        if (!ChainUtils.isEVMChainId(activeChain)) {
          throw new Error(
            "LiFi playground grants require Base (0x2105). Switch chain first.",
          );
        }
        if (String(activeChain).toLowerCase() !== BASE_CHAIN_ID) {
          throw new Error(
            "LiFi playground grants require Base (0x2105). Switch chain first.",
          );
        }
        const meta = hostChainMeta(String(activeChain));
        if (!meta) {
          throw new Error(`No USDC fixture for chain ${activeChain}.`);
        }
        const outputRecipient = ConversionUtils.addressToBytes32Hex(account);
        const outputAssetId =
          ConversionUtils.addressToBytes32Hex(DEMO_WETH_BASE);
        const responses = await proxy.ethereum.request({
          method: "wallet_requestExecutionPermissions",
          params: [
            {
              chainId: activeChain,
              from: account,
              to: EVMAccountAddress(DEMO_EXECUTION_DELEGATEE),
              permission: {
                type: "lifi-swap-approve",
                isAdjustmentAllowed: true,
                data: {
                  tokenAddress: meta.usdc,
                  spender: DEMO_LIFI_DIAMOND_BASE,
                },
              },
            },
            {
              chainId: activeChain,
              from: account,
              to: EVMAccountAddress(DEMO_EXECUTION_DELEGATEE),
              permission: {
                type: "lifi-swap-periodic",
                isAdjustmentAllowed: true,
                data: {
                  lifiDiamond: DEMO_LIFI_DIAMOND_BASE,
                  tokenAddress: meta.usdc,
                  outputAssetId,
                  outputRecipient,
                  destinationChainId: "8453",
                  quoteSigner: DEMO_LIFI_QUOTE_SIGNER,
                  periodAmount: TEN_USDC_ATOMS_HEX,
                  periodDuration: 86_400,
                  slippageBps: 50,
                },
              },
            },
          ],
        });
        const next: SessionGrant[] = responses.map((response) => {
          grantSeqRef.current += 1;
          return {
            id: `grant-${grantSeqRef.current}`,
            response,
          };
        });
        setSessionGrants((prev) => [...next, ...prev]);
        reportStatus(
          `${next.length} LiFi permissions granted (approve + swap; kept in memory).`,
        );
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "LiFi requestExecutionPermissions failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleCancelDelegation = (id: string) => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    const grant = sessionGrants.find((g) => g.id === id);
    if (!grant) {
      reportStatus("Grant not found in session memory.", true);
      return;
    }
    setBusy(true);
    setDelegationsOutput(null);
    reportStatus("Canceling EIP-7715 permission…");
    void (async () => {
      try {
        proxy.showWallet();
        setWalletVisible(true);
        await proxy.rpc("requestCancelDelegations", {
          permissionContexts: [grant.response.context],
        });
        setSessionGrants((prev) => prev.filter((g) => g.id !== id));
        reportStatus("Permission canceled on-chain and removed from memory.");
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "requestCancelDelegations failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleCancelSelectedDelegations = (ids: string[]) => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    const selected = new Set(ids);
    const grants = sessionGrants.filter((g) => selected.has(g.id));
    if (grants.length === 0) {
      reportStatus("No matching grants selected.", true);
      return;
    }
    setBusy(true);
    setDelegationsOutput(null);
    reportStatus(`Canceling ${grants.length} EIP-7715 permission(s)…`);
    void (async () => {
      try {
        proxy.showWallet();
        setWalletVisible(true);
        await proxy.rpc("requestCancelDelegations", {
          permissionContexts: grants.map((g) => g.response.context),
        });
        const idSet = new Set(ids);
        setSessionGrants((prev) => prev.filter((g) => !idSet.has(g.id)));
        reportStatus(
          `${grants.length} permission(s) canceled on-chain and removed from memory.`,
        );
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "requestCancelDelegations failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleGetSupportedPermissions = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    reportStatus("Fetching supported execution permissions…");
    void (async () => {
      try {
        const result = await proxy.ethereum.request({
          method: "wallet_getSupportedExecutionPermissions",
        });
        setDelegationsOutput(JSON.stringify(result, null, 2));
        reportStatus("Supported permissions loaded.");
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "getSupportedExecutionPermissions failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const handleGetGrantedPermissions = () => {
    const proxy = proxyRef.current;
    if (!proxy) return;
    setBusy(true);
    reportStatus("Fetching granted execution permissions…");
    void (async () => {
      try {
        const result = await proxy.ethereum.request({
          method: "wallet_getGrantedExecutionPermissions",
        });
        setDelegationsOutput(JSON.stringify(result, null, 2));
        reportStatus(
          Array.isArray(result)
            ? `${result.length} granted permission(s) from vault.`
            : "Granted permissions loaded.",
        );
      } catch (error) {
        reportStatus(
          error instanceof Error
            ? error.message
            : "getGrantedExecutionPermissions failed",
          true,
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  const walletActionProps = {
    ready,
    busy,
    account,
    chainId,
    message,
    signMode,
    typedDataJson,
    usdcMode,
    usdcDestination,
    usdcAmount,
    usdcApproveToken,
    status,
    statusIsError,
    signature,
    usdcOutput,
    txHash,
    txExplorerUrl,
    onConnect: handleConnect,
    onChainChange: handleChainChange,
    onRefreshChain: handleRefreshChain,
    onGetBitcoinBalance: handleGetBitcoinBalance,
    onMessageChange: setMessage,
    onSignModeChange: handleSignModeChange,
    onTypedDataJsonChange: setTypedDataJson,
    onUsdcModeChange: handleUsdcModeChange,
    onUsdcDestinationChange: setUsdcDestination,
    onUsdcAmountChange: setUsdcAmount,
    onUsdcApproveTokenChange: setUsdcApproveToken,
    onLoadPermit2TypedData: handleLoadPermit2TypedData,
    onSign: handleSign,
    onLoadSiwe: handleLoadSiwe,
    onSolanaSignAndSend: handleSolanaSignAndSend,
    onSolanaSignTransaction: handleSolanaSignTransaction,
    walletVisible,
    onToggleWallet: handleToggleWallet,
    onUsdcAction: handleUsdcAction,
    onSendCalls: handleSendCalls,
    onFocusUsdcArc: handleFocusUsdcArc,
    onFocusUsdtBase: handleFocusUsdtBase,
    onUnfocusWallet: handleUnfocusWallet,
    onAddAsset: handleAddAsset,
    onOnramp: handleOnramp,
    onBridge: handleBridge,
    bridgeSourceChainId,
    bridgeDestinationChainId,
    bridgeAmount,
    bridgeSpeed,
    onBridgeSourceChange: setBridgeSourceChainId,
    onBridgeDestinationChange: setBridgeDestinationChainId,
    onBridgeAmountChange: setBridgeAmount,
    onBridgeSpeedChange: setBridgeSpeed,
    sessionGrants: sessionGrants.map((g) => ({
      id: g.id,
      summary: grantSummary(g.response),
      json: JSON.stringify(g.response, null, 2),
    })),
    delegationsOutput,
    onRequestDelegation: handleRequestDelegation,
    onRequestLiFiDelegation: handleRequestLiFiDelegation,
    onCancelDelegation: handleCancelDelegation,
    onCancelSelectedDelegations: handleCancelSelectedDelegations,
    onGetSupportedPermissions: handleGetSupportedPermissions,
    onGetGrantedPermissions: handleGetGrantedPermissions,
  };

  return {
    ready,
    setReady,
    setWalletVisible,
    reportStatus,
    refreshChainFromWallet,
    walletActionProps,
    handleApplyStyle,
  };
}
