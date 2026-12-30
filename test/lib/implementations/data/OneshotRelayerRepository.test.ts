import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  RelayerTransactionId,
  SOLANA_DEVNET_CHAIN_ID,
} from "@1shotapi/ows-types";

import { OneshotRelayerRepository } from "@/lib/implementations/data/OneshotRelayerRepository.ts";
import { RelayerRpcError } from "@/lib/types/error/RelayerRpcError.ts";

const URL = "https://relayer.example";
const CHAIN = SOLANA_DEVNET_CHAIN_ID;
const TASK_ID = RelayerTransactionId(`0x${"ab".repeat(32)}`);

const CAPABILITY = {
  feePayer: "AUcjGDgBSPi2uvJz6UfKRwPGiDbkFcsfyqiyAzhfrN5D",
  tokens: [
    {
      mint: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
      symbol: "USDC",
      decimals: 6,
      tokenProgram: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
      feeReceiverTokenAccount: "CPFuQ8TAuCF7UmhWiyihZBrZPMubdYofVLZUuE4yuVMY",
    },
  ],
  limits: {
    maxComputeUnitLimit: 400000,
    maxComputeUnitPrice: "1000000",
    maxPriorityFeeLamports: "400000",
    maxSignatures: 3,
  },
};

/** Answers each JSON-RPC call with the next body; records the requests. */
async function withRelayer(
  bodies: unknown[],
  run: (requests: Array<{ method: string; params: unknown }>) => Promise<void>,
): Promise<void> {
  const original = globalThis.fetch;
  const requests: Array<{ method: string; params: unknown }> = [];
  const queue = [...bodies];
  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    requests.push(JSON.parse(String(init?.body)));
    return new Response(
      JSON.stringify({ jsonrpc: "2.0", id: 1, ...(queue.shift() as object) }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  }) as typeof fetch;
  try {
    await run(requests);
  } finally {
    globalThis.fetch = original;
  }
}

describe("OneshotRelayerRepository Solana", () => {
  it("parses capabilities and reuses them", async () => {
    await withRelayer(
      [{ result: { [CHAIN]: CAPABILITY } }],
      async (requests) => {
        const repository = new OneshotRelayerRepository();
        const first = await repository.getSolanaCapabilities(URL, CHAIN);
        const second = await repository.getSolanaCapabilities(URL, CHAIN);
        assert.equal(requests.length, 1);
        assert.deepEqual(requests[0]!.params, [CHAIN]);
        assert.equal(first, second);
        assert.equal(first!.feePayer, CAPABILITY.feePayer);
        assert.equal(first!.limits.maxComputeUnitPrice, 1_000_000n);
        assert.equal(first!.tokens[0]!.decimals, 6);
      },
    );
  });

  it("returns null for an unsponsored chain and asks again next time", async () => {
    await withRelayer(
      [{ result: {} }, { result: { [CHAIN]: CAPABILITY } }],
      async (requests) => {
        const repository = new OneshotRelayerRepository();
        assert.equal(await repository.getSolanaCapabilities(URL, CHAIN), null);
        assert.notEqual(
          await repository.getSolanaCapabilities(URL, CHAIN),
          null,
        );
        assert.equal(requests.length, 2);
      },
    );
  });

  it("maps an estimate, including a failed simulation", async () => {
    await withRelayer(
      [
        {
          result: {
            success: false,
            feePayer: CAPABILITY.feePayer,
            feeLamports: "10020",
            paymentTokenAddress: CAPABILITY.tokens[0]!.mint,
            requiredPaymentAmount: "10000",
            context: "ctx",
            error: "BlockhashNotFound",
          },
        },
      ],
      async (requests) => {
        const estimate =
          await new OneshotRelayerRepository().estimateSolanaTransaction(
            URL,
            CHAIN,
            "AA==",
          );
        assert.equal(estimate.success, false);
        assert.equal(estimate.error, "BlockhashNotFound");
        assert.equal(estimate.feeLamports, 10_020n);
        assert.equal(estimate.requiredPaymentAmount, 10_000n);
        assert.deepEqual(requests[0]!.params, {
          chainId: CHAIN,
          transaction: "AA==",
        });
      },
    );
  });

  it("reads the signature from a Submitted and a Confirmed status", async () => {
    await withRelayer(
      [
        { result: { status: 100 } },
        { result: { status: 110, hash: "sig" } },
        { result: { status: 200, receipt: { transactionHash: "sig" } } },
        { result: { status: 400, message: "expired" } },
      ],
      async () => {
        const repository = new OneshotRelayerRepository();
        const read = () => repository.getSolanaStatus(URL, TASK_ID);
        assert.equal((await read()).signature, undefined);
        assert.equal((await read()).signature, "sig");
        assert.equal((await read()).signature, "sig");
        assert.equal((await read()).message, "expired");
      },
    );
  });

  it("throws a typed error carrying the code and retry time", async () => {
    await withRelayer(
      [
        {
          error: {
            code: 4203,
            message: "Rate limit exceeded",
            data: { retryAfterSeconds: 17 },
          },
        },
      ],
      async () => {
        await assert.rejects(
          new OneshotRelayerRepository().estimateSolanaTransaction(
            URL,
            CHAIN,
            "AA==",
          ),
          (error: unknown) => {
            assert.ok(error instanceof RelayerRpcError);
            assert.equal(error.code, 4203);
            assert.equal(error.retryAfterSeconds, 17);
            assert.match(error.message, /error 4203: Rate limit exceeded/);
            return true;
          },
        );
      },
    );
  });
});
