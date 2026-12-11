import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  Base64String,
  SolanaChainId,
  SolanaTransactionHash,
} from "@1shotapi/ows-types";

import { AlchemySolanaRpc } from "@/lib/implementations/data/AlchemySolanaRpc.ts";
import type { IChainRepository } from "@/lib/interfaces/data/IChainRepository.ts";

const chainId = SolanaChainId("solana:mainnet");

function rpc(): AlchemySolanaRpc {
  return new AlchemySolanaRpc({
    get: async () => ({ rpcUrl: "https://solana.example/rpc" }),
  } as unknown as IChainRepository);
}

function withFetch(body: unknown, run: () => Promise<void>): Promise<void> {
  const original = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })) as typeof fetch;
  return run().finally(() => {
    globalThis.fetch = original;
  });
}

describe("AlchemySolanaRpc errors", () => {
  it("includes the runtime error and program logs from error.data", async () => {
    await withFetch(
      {
        jsonrpc: "2.0",
        id: 1,
        error: {
          code: -32002,
          message: "Transaction simulation failed",
          data: {
            err: { InsufficientFundsForRent: { account_index: 0 } },
            logs: ["log 1", "log 2"],
          },
        },
      },
      async () => {
        await assert.rejects(
          rpc().sendRawTransaction(chainId, Base64String("AA==")),
          (error: Error) => {
            assert.match(error.message, /Transaction simulation failed/);
            assert.match(error.message, /InsufficientFundsForRent/);
            assert.match(error.message, /log 1 \| log 2/);
            return true;
          },
        );
      },
    );
  });

  it("keeps the plain message when error.data is absent", async () => {
    await withFetch(
      {
        jsonrpc: "2.0",
        id: 1,
        error: { code: -32600, message: "Bad request" },
      },
      async () => {
        await assert.rejects(rpc().getLatestBlockhash(chainId), {
          message: "Bad request",
        });
      },
    );
  });

  it("reads a missing signature status as null", async () => {
    await withFetch(
      { jsonrpc: "2.0", id: 1, result: { value: [null] } },
      async () => {
        assert.equal(
          await rpc().getSignatureStatuses(
            chainId,
            SolanaTransactionHash("sig"),
          ),
          null,
        );
      },
    );
  });

  it("reads a confirmed signature status", async () => {
    await withFetch(
      {
        jsonrpc: "2.0",
        id: 1,
        result: {
          value: [{ err: null, confirmationStatus: "confirmed" }],
        },
      },
      async () => {
        assert.deepEqual(
          await rpc().getSignatureStatuses(
            chainId,
            SolanaTransactionHash("sig"),
          ),
          { err: null, confirmationStatus: "confirmed" },
        );
      },
    );
  });

  it("reads the rent-exempt minimum as lamports", async () => {
    await withFetch({ jsonrpc: "2.0", id: 1, result: 890880 }, async () => {
      assert.equal(
        await rpc().getMinimumBalanceForRentExemption(chainId, 0),
        890_880n,
      );
    });
  });
});
