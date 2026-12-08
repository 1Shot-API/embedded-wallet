/** JSON-RPC error codes the wallet reacts to. See the relayer's `openrpc.json`. */
export enum ERelayerRpcErrorCode {
  RateLimitExceeded = 4203,
  DuplicateTask = 4214,
}

/** A JSON-RPC error answer from the 1Shot relayer. */
export class RelayerRpcError extends Error {
  constructor(
    public readonly method: string,
    public readonly code: number,
    public readonly relayerMessage: string,
    public readonly data: unknown,
  ) {
    super(`Relayer ${method} error ${code}: ${relayerMessage}`);
    this.name = "RelayerRpcError";
  }

  /** Seconds to wait before retrying, when the relayer rate limited the call. */
  get retryAfterSeconds(): number | null {
    if (this.code !== ERelayerRpcErrorCode.RateLimitExceeded) return null;
    const seconds = (this.data as { retryAfterSeconds?: unknown } | null)
      ?.retryAfterSeconds;
    return typeof seconds === "number" ? seconds : null;
  }
}
