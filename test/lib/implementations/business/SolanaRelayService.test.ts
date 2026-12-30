import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  RelayerTransactionId,
  SOLANA_DEVNET_CHAIN_ID,
  SolanaTransactionHash,
} from "@1shotapi/ows-types";
import {
  decompileTransactionMessage,
  getCompiledTransactionMessageDecoder,
  getTransactionDecoder,
} from "@solana/kit";
import { getTransferCheckedInstructionDataDecoder } from "@solana-program/token";

import { SolanaRelayService } from "@/lib/implementations/business/SolanaRelayService.ts";
import { SolanaRelayTxBuilder } from "@/lib/implementations/utils/SolanaRelayTxBuilder.ts";
import { SolanaTxUtils } from "@/lib/implementations/utils/SolanaTxUtils.ts";
import type { ISolanaRelayPaymentOption } from "@/lib/interfaces/business/ISolanaRelayService.ts";
import type { IChainRepository } from "@/lib/interfaces/data/IChainRepository.ts";
import type {
  IOneshotRelayerRepository,
  ISolanaRelayerCapabilities,
  ISolanaRelayerEstimateResult,
  ISolanaRelayerSendParams,
  ISolanaRelayerStatusResult,
} from "@/lib/interfaces/data/IOneshotRelayerRepository.ts";
import type { ISolanaRpc } from "@/lib/interfaces/data/ISolanaRpc.ts";
import type { IOWSProvider } from "@/lib/interfaces/utils/IOWSProvider.ts";
import type { ITransactionUtils } from "@/lib/interfaces/utils/ITransactionUtils.ts";
import { ESolanaRelayBlocker } from "@/lib/types/enum/ESolanaRelayBlocker.ts";
import {
  SolanaRelayBlockedError,
  SolanaRelayTaskError,
} from "@/lib/types/error";
import { makeSolanaLamports } from "@/lib/types/primitives/SolanaLamports.ts";

import {
  BLOCKHASH,
  CAPABILITIES,
  hostMessage,
  OWNER,
  SOURCE_TOKEN_ACCOUNT,
  transferSol,
  USDC,
} from "../../../fixtures/solana/relay.ts";

const CHAIN = SOLANA_DEVNET_CHAIN_ID;
const TASK_ID = RelayerTransactionId(`0x${"ab".repeat(32)}`);
const TX_SIGNATURE = SolanaTransactionHash("relayerFeePayerSignature");
const OPTION: ISolanaRelayPaymentOption = {
  token: USDC,
  feePayer: CAPABILITIES.feePayer,
  sourceTokenAccount: SOURCE_TOKEN_ACCOUNT,
  balance: 5_000_000n,
};

function estimateOf(
  overrides: Partial<ISolanaRelayerEstimateResult> = {},
): ISolanaRelayerEstimateResult {
  return {
    success: true,
    feeLamports: makeSolanaLamports(10_020n),
    paymentToken: USDC.mint,
    requiredPaymentAmount: 10_000n,
    context: "quote-context",
    error: null,
    ...overrides,
  };
}

/** Payment amount and signature slots of a wire transaction sent to the relayer. */
function readWire(transaction: string) {
  const decoded = getTransactionDecoder().decode(
    Buffer.from(transaction, "base64"),
  );
  const { instructions } = decompileTransactionMessage(
    getCompiledTransactionMessageDecoder().decode(decoded.messageBytes),
  );
  return {
    signed: Object.values(decoded.signatures).map((s) => s !== null),
    paymentAmount: getTransferCheckedInstructionDataDecoder().decode(
      instructions.at(-1)!.data!,
    ).amount,
  };
}

interface IHarnessOptions {
  capabilities?: ISolanaRelayerCapabilities | null;
  useRelayer?: boolean;
  estimates?: ISolanaRelayerEstimateResult[];
  statuses?: ISolanaRelayerStatusResult[];
  unitsConsumed?: number;
  simulationErr?: unknown;
}

function harness(options: IHarnessOptions = {}) {
  const estimates = [...(options.estimates ?? [])];
  const statuses = [...(options.statuses ?? [])];
  const calls = {
    estimated: [] as string[],
    sent: [] as ISolanaRelayerSendParams[],
    signCount: 0,
    simulated: 0,
  };

  const relayer = {
    getSolanaCapabilities: async () =>
      options.capabilities === undefined ? CAPABILITIES : options.capabilities,
    estimateSolanaTransaction: async (
      _url: string,
      _chain: string,
      transaction: string,
    ) => {
      calls.estimated.push(transaction);
      return estimates.shift() ?? estimateOf();
    },
    sendSolanaTransaction: async (
      _url: string,
      params: ISolanaRelayerSendParams,
    ) => {
      calls.sent.push(params);
      return TASK_ID;
    },
    getSolanaStatus: async () =>
      statuses.shift() ?? { status: 200, signature: TX_SIGNATURE },
  } as unknown as IOneshotRelayerRepository;

  const rpc = {
    getLatestBlockhash: async () => BLOCKHASH,
    simulateTransaction: async () => {
      calls.simulated += 1;
      return {
        err: options.simulationErr ?? null,
        unitsConsumed: options.unitsConsumed ?? 6_500,
      };
    },
    accountExists: async () => true,
    getTokenAccountBalance: async () => ({ amount: 42n, decimals: 6 }),
  } as unknown as ISolanaRpc;

  const service = new SolanaRelayService(
    {
      get: async () => ({
        useRelayer: options.useRelayer ?? true,
        relayerUrl: "https://relayer.example",
      }),
    } as unknown as IChainRepository,
    relayer,
    rpc,
    {
      getSigner: async () => ({
        solana: {
          signTransaction: async (inputs: unknown[]) => {
            calls.signCount += 1;
            return inputs.map(() => ({
              signatureBytes: new Uint8Array(64).fill(9),
            }));
          },
        },
      }),
    } as unknown as IOWSProvider,
    new SolanaRelayTxBuilder(),
    new SolanaTxUtils(),
    { resolveHostDomain: () => "host.example" } as unknown as ITransactionUtils,
  );
  const work = service.workFromInstructions(CHAIN, OWNER, [transferSol(5n)]);
  return { service, work, calls };
}

describe("SolanaRelayService.getPaymentOptions", () => {
  it("lists the relayer's tokens with the owner's balance", async () => {
    const { service } = harness();
    const options = await service.getPaymentOptions(CHAIN, OWNER);
    assert.equal(options.length, 1);
    assert.equal(options[0]!.token.mint, USDC.mint);
    assert.equal(options[0]!.balance, 42n);
  });

  it("is empty when the relayer does not sponsor the chain", async () => {
    assert.deepEqual(
      await harness({ capabilities: null }).service.getPaymentOptions(
        CHAIN,
        OWNER,
      ),
      [],
    );
    assert.deepEqual(
      await harness({ useRelayer: false }).service.getPaymentOptions(
        CHAIN,
        OWNER,
      ),
      [],
    );
  });
});

describe("SolanaRelayService.quote", () => {
  it("sizes the compute limit from simulation and prices unsigned bytes", async () => {
    const { service, work, calls } = harness({ unitsConsumed: 6_500 });
    const quote = await service.quote(work, OPTION);

    assert.equal(quote.feeAtoms, 10_000n);
    assert.equal(quote.feeLamports, 10_020n);
    assert.equal(quote.computeUnitLimit, 8_800); // 6,500 × 1.2 + 1,000
    assert.equal(calls.signCount, 0);
    assert.deepEqual(readWire(calls.estimated[0]!).signed, [false, false]);
  });

  it("uses a host's own limit without simulating", async () => {
    const { service, calls } = harness();
    const { getSetComputeUnitLimitInstruction } =
      await import("@solana-program/compute-budget");
    const work = await service.workFromHostMessage(
      CHAIN,
      OWNER,
      hostMessage([
        getSetComputeUnitLimitInstruction({ units: 50_000 }),
        transferSol(5n),
      ]),
    );
    assert.equal((await service.quote(work, OPTION)).computeUnitLimit, 50_000);
    assert.equal(calls.simulated, 0);
  });

  it("is blocked when the transaction needs more compute than the cap", async () => {
    const { service, work } = harness({ unitsConsumed: 390_000 });
    await assert.rejects(service.quote(work, OPTION), (error: unknown) => {
      assert.ok(error instanceof SolanaRelayBlockedError);
      assert.equal(error.blocker, ESolanaRelayBlocker.ComputeLimit);
      return true;
    });
  });

  it("fails with the reason when the transaction would fail", async () => {
    await assert.rejects(
      (async () => {
        const { service, work } = harness({
          simulationErr: { InstructionError: [0, "Custom"] },
        });
        return service.quote(work, OPTION);
      })(),
      /would fail/,
    );
    await assert.rejects(
      (async () => {
        const { service, work } = harness({
          estimates: [
            estimateOf({ success: false, error: "no token account" }),
          ],
        });
        return service.quote(work, OPTION);
      })(),
      /no token account/,
    );
  });

  it("refuses an absurd fee", async () => {
    const { service, work } = harness({
      estimates: [estimateOf({ requiredPaymentAmount: 5_000_001n })],
    });
    await assert.rejects(service.quote(work, OPTION), /unexpectedly high fee/);
  });
});

describe("SolanaRelayService.send", () => {
  it("signs once, pays the quoted fee and returns the relayer's signature", async () => {
    const { service, work, calls } = harness();
    const quote = await service.quote(work, OPTION);
    const result = await service.send(work, quote, true);

    assert.equal(result.signature, TX_SIGNATURE);
    assert.equal(result.relayerTransactionId, TASK_ID);
    assert.equal(calls.signCount, 1);
    assert.equal(calls.sent.length, 1);
    const sent = calls.sent[0]!;
    assert.equal(sent.context, "quote-context");
    assert.equal(sent.chainId, CHAIN);
    assert.deepEqual(JSON.parse(sent.memo!), {
      wallet: OWNER,
      host: "host.example",
    });
    const wire = readWire(sent.transaction);
    // Fee payer slot empty, owner slot signed.
    assert.deepEqual(wire.signed, [false, true]);
    assert.equal(wire.paymentAmount, 10_000n);
    // The bytes priced after signing are the bytes sent.
    assert.equal(calls.estimated.at(-1), sent.transaction);
  });

  it("adds the signatures of keypairs the wallet holds", async () => {
    const { address, generateKeyPairSigner } = await import("@solana/kit");
    const { getTransferSolInstruction } =
      await import("@solana-program/system");
    const { service, calls } = harness();
    const newAccount = await generateKeyPairSigner();
    const work = service.workFromInstructions(
      CHAIN,
      OWNER,
      [
        transferSol(5n),
        getTransferSolInstruction({
          source: newAccount,
          destination: address(OWNER),
          amount: 1n,
        }),
      ],
      [newAccount],
    );
    const quote = await service.quote(work, OPTION);
    // Priced unsigned: no keypair signs before the user confirms.
    assert.deepEqual(readWire(calls.estimated[0]!).signed, [
      false,
      false,
      false,
    ]);

    await service.send(work, quote, true);
    assert.equal(calls.signCount, 1);
    // Fee payer slot empty; the owner and the keypair have signed.
    assert.deepEqual(readWire(calls.sent[0]!.transaction).signed, [
      false,
      true,
      true,
    ]);
  });

  it("asks again and re-signs when the fee rose after signing", async () => {
    const { service, work, calls } = harness({
      estimates: [
        estimateOf(),
        estimateOf({ requiredPaymentAmount: 12_000n }),
        estimateOf({ requiredPaymentAmount: 12_000n }),
      ],
    });
    const quote = await service.quote(work, OPTION);
    const asked: bigint[] = [];
    await service.send(work, quote, true, {
      onFinalFeeRequired: async (fee) => {
        asked.push(fee);
      },
    });
    assert.deepEqual(asked, [12_000n]);
    assert.equal(calls.signCount, 2);
    assert.equal(readWire(calls.sent[0]!.transaction).paymentAmount, 12_000n);
  });

  it("sends nothing when the user declines the higher fee", async () => {
    const { service, work, calls } = harness({
      estimates: [estimateOf(), estimateOf({ requiredPaymentAmount: 12_000n })],
    });
    const quote = await service.quote(work, OPTION);
    await assert.rejects(
      service.send(work, quote, true, {
        onFinalFeeRequired: async () => {
          throw new Error("declined");
        },
      }),
      /declined/,
    );
    assert.equal(calls.sent.length, 0);
  });

  it("re-signs once when the blockhash expired during signing", async () => {
    const expired = estimateOf({ success: false, error: "BlockhashNotFound" });
    const { service, work, calls } = harness({
      estimates: [estimateOf(), expired, estimateOf()],
    });
    const quote = await service.quote(work, OPTION);
    await service.send(work, quote, true);
    assert.equal(calls.signCount, 2);
    assert.equal(calls.sent.length, 1);

    const second = harness({ estimates: [estimateOf(), expired, expired] });
    const secondQuote = await second.service.quote(second.work, OPTION);
    await assert.rejects(
      second.service.send(second.work, secondQuote, true),
      /BlockhashNotFound/,
    );
    assert.equal(second.calls.sent.length, 0);
  });

  it("waits for confirmation, or returns at Submitted for hosts", async () => {
    const statuses: ISolanaRelayerStatusResult[] = [
      { status: 100 },
      { status: 110, signature: TX_SIGNATURE },
    ];
    const early = harness({ statuses });
    const earlyQuote = await early.service.quote(early.work, OPTION);
    const result = await early.service.send(early.work, earlyQuote, false);
    assert.equal(result.signature, TX_SIGNATURE);
  });

  it("reports a rejected task as not charged and a reverted one as failed", async () => {
    for (const [status, landed] of [
      [400, false],
      [500, true],
    ] as const) {
      const { service, work } = harness({
        statuses: [{ status, message: "reason" }],
      });
      const quote = await service.quote(work, OPTION);
      await assert.rejects(
        service.send(work, quote, true),
        (error: unknown) => {
          assert.ok(error instanceof SolanaRelayTaskError);
          assert.equal(error.landed, landed);
          assert.equal(error.relayerMessage, "reason");
          return true;
        },
      );
    }
  });
});
