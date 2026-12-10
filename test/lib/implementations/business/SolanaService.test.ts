import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { SolanaChainId, SolanaTransactionHash } from "@1shotapi/ows-types";
import { AccountRole, address } from "@solana/kit";
import { SYSTEM_PROGRAM_ADDRESS } from "@solana-program/system";
import {
  ASSOCIATED_TOKEN_PROGRAM_ADDRESS,
  findAssociatedTokenPda,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

import { SolanaService } from "@/lib/implementations/business/SolanaService.ts";
import type { ISolanaRpc } from "@/lib/interfaces/data/ISolanaRpc.ts";
import type { IOWSProvider } from "@/lib/interfaces/utils/IOWSProvider.ts";
import { ESolanaSendAmountIssue } from "@/lib/types/enum/ESolanaSendAmountIssue.ts";
import { SolanaSendAmountError } from "@/lib/types/error/SolanaSendAmountError.ts";
import { makeSolanaLamports } from "@/lib/types/primitives/SolanaLamports.ts";

import {
  BLOCKHASH,
  OWNER,
  RECIPIENT,
  USDC,
} from "../../../fixtures/solana/relay.ts";

const chainId = SolanaChainId("solana:devnet");
const RENT_MIN = makeSolanaLamports(890_880n);
const ATA_RENT = makeSolanaLamports(2_039_280n);

interface IChainState {
  solBalance: bigint;
  tokenBalance: bigint;
  /** Whether the recipient already has a token account. */
  recipientHasTokenAccount: boolean;
  fee: bigint | null;
}

/** The Signing Layer must not be reached: nothing here signs. */
const noSigner = {
  getSigner: () => {
    throw new Error("unexpected signer use");
  },
} as unknown as IOWSProvider;

async function service(state: Partial<IChainState> = {}) {
  const chain: IChainState = {
    solBalance: 10_000_000n,
    tokenBalance: 5_000_000n,
    recipientHasTokenAccount: true,
    fee: 5_000n,
    ...state,
  };
  const [recipientAta] = await findAssociatedTokenPda({
    owner: address(RECIPIENT),
    mint: address(USDC.mint),
    tokenProgram: TOKEN_PROGRAM_ADDRESS,
  });
  return new SolanaService(
    {
      getBalance: async () => makeSolanaLamports(chain.solBalance),
      getLatestBlockhash: async () => BLOCKHASH,
      getMinimumBalanceForRentExemption: async () => RENT_MIN,
      getFeeForMessage: async () =>
        chain.fee === null ? null : makeSolanaLamports(chain.fee),
      getMintTokenProgram: async () => USDC.tokenProgram,
      accountExists: async (_chainId: SolanaChainId, account: string) =>
        account === recipientAta ? chain.recipientHasTokenAccount : true,
      getTokenAccountBalance: async () => ({
        amount: chain.tokenBalance,
        decimals: USDC.decimals,
      }),
    } as unknown as ISolanaRpc,
    noSigner,
  );
}

const splParams = {
  chainId,
  from: OWNER,
  to: RECIPIENT,
  mint: USDC.mint,
  amount: 1_000_000n,
  decimals: USDC.decimals,
};

describe("SolanaService.buildSendInstructions", () => {
  it("builds one transfer with the sender as signer, without signing", async () => {
    const instructions = (await service()).buildSendInstructions({
      chainId,
      from: OWNER,
      to: RECIPIENT,
      amountLamports: makeSolanaLamports(1_000n),
    });
    assert.equal(instructions.length, 1);
    const [transfer] = instructions;
    assert.equal(transfer!.programAddress, SYSTEM_PROGRAM_ADDRESS);
    assert.deepEqual(
      transfer!.accounts!.map((account) => [account.address, account.role]),
      [
        [address(OWNER), AccountRole.WRITABLE_SIGNER],
        [address(RECIPIENT), AccountRole.WRITABLE],
      ],
    );
  });
});

describe("SolanaService.getSendRequirements", () => {
  it("uses the fee the network reports", async () => {
    const requirements = await (
      await service({ fee: 7_500n })
    ).getSendRequirements(chainId, OWNER, RECIPIENT);
    assert.equal(requirements.feeLamports, 7_500n);
    assert.equal(requirements.rentExemptMinimumLamports, RENT_MIN);
  });

  it("falls back to the base fee when the network cannot say", async () => {
    const instance = await service({ fee: null });
    const requirements = await instance.getSendRequirements(
      chainId,
      OWNER,
      RECIPIENT,
    );
    assert.equal(
      requirements.feeLamports,
      instance.estimateTransferFeeLamports(),
    );
  });
});

describe("SolanaService.buildSendSplInstructions", () => {
  it("is a single transfer when the recipient has a token account", async () => {
    const plan = await (await service()).buildSendSplInstructions(splParams);
    assert.equal(plan.createdRecipientAta, false);
    assert.equal(plan.rentLamports, 0n);
    assert.deepEqual(
      plan.instructions.map((instruction) => instruction.programAddress),
      [TOKEN_PROGRAM_ADDRESS],
    );
  });

  it("creates the recipient token account first, paid by the sender", async () => {
    const plan = await (
      await service({ recipientHasTokenAccount: false })
    ).buildSendSplInstructions(splParams);
    assert.equal(plan.createdRecipientAta, true);
    assert.equal(plan.rentLamports, ATA_RENT);
    assert.deepEqual(
      plan.instructions.map((instruction) => instruction.programAddress),
      [ASSOCIATED_TOKEN_PROGRAM_ADDRESS, TOKEN_PROGRAM_ADDRESS],
    );
    // The relayer's fee payer may not fund accounts, so rent is the sender's.
    const payer = plan.instructions[0]!.accounts![0]!;
    assert.equal(payer.address, address(OWNER));
    assert.equal(payer.role, AccountRole.WRITABLE_SIGNER);
  });

  it("refuses more tokens than the sender holds", async () => {
    await assert.rejects(
      (await service({ tokenBalance: 999_999n })).buildSendSplInstructions(
        splParams,
      ),
      /Insufficient token balance/,
    );
  });
});

describe("SolanaService.assertSponsoredSpend", () => {
  it("accepts rent that empties the wallet's SOL: no fee is owed", async () => {
    await (
      await service({ solBalance: ATA_RENT })
    ).assertSponsoredSpend(chainId, OWNER, ATA_RENT);
  });

  it("rejects rent the wallet's SOL cannot cover", async () => {
    await assert.rejects(
      (await service({ solBalance: 0n })).assertSponsoredSpend(
        chainId,
        OWNER,
        ATA_RENT,
      ),
      (error: unknown) =>
        error instanceof SolanaSendAmountError &&
        error.issue === ESolanaSendAmountIssue.InsufficientBalance,
    );
  });
});

// The fake chain only varies RECIPIENT's token account, so it is the owner here.
const ataParams = { chainId, owner: RECIPIENT, mint: USDC.mint };

describe("SolanaService.buildEnsureAtaInstructions", () => {
  it("creates the account with the owner paying its rent", async () => {
    const plan = await (
      await service({ recipientHasTokenAccount: false })
    ).buildEnsureAtaInstructions(ataParams);
    assert.equal(plan.exists, false);
    assert.equal(plan.rentLamports, ATA_RENT);
    assert.equal(plan.instructions.length, 1);
    const [create] = plan.instructions;
    assert.equal(create!.programAddress, ASSOCIATED_TOKEN_PROGRAM_ADDRESS);
    assert.deepEqual(
      [create!.accounts![0]!.address, create!.accounts![0]!.role],
      [address(RECIPIENT), AccountRole.WRITABLE_SIGNER],
    );
    assert.equal(create!.accounts![1]!.address, address(plan.ataAddress));
  });

  it("has nothing to send when the account exists", async () => {
    const plan = await (await service()).buildEnsureAtaInstructions(ataParams);
    assert.equal(plan.exists, true);
    assert.equal(plan.rentLamports, 0n);
    assert.deepEqual(plan.instructions, []);
  });
});

describe("SolanaService.buildCloseAtaInstructions", () => {
  it("closes the empty account, returning the rent to the owner", async () => {
    const instructions = await (
      await service({ tokenBalance: 0n })
    ).buildCloseAtaInstructions(ataParams);
    assert.equal(instructions.length, 1);
    const [close] = instructions;
    assert.equal(close!.programAddress, TOKEN_PROGRAM_ADDRESS);
    assert.deepEqual(
      close!
        .accounts!.slice(1)
        .map((account) => [account.address, account.role]),
      [
        [address(RECIPIENT), AccountRole.WRITABLE],
        [address(RECIPIENT), AccountRole.READONLY_SIGNER],
      ],
    );
  });

  it("refuses an account that still holds tokens", async () => {
    await assert.rejects(
      (await service({ tokenBalance: 1n })).buildCloseAtaInstructions(
        ataParams,
      ),
      /must be empty/,
    );
  });

  it("refuses an account that does not exist", async () => {
    await assert.rejects(
      (
        await service({ recipientHasTokenAccount: false })
      ).buildCloseAtaInstructions(ataParams),
      /does not exist/,
    );
  });
});

describe("SolanaService.confirmSignature", () => {
  const signature = SolanaTransactionHash("relayedSignature");

  function confirmingService(options: {
    statuses: Array<{
      err: unknown | null;
      confirmationStatus: "processed" | "confirmed" | "finalized" | null;
    } | null>;
    heights?: bigint[];
  }) {
    let statusIndex = 0;
    let heightIndex = 0;
    return new SolanaService(
      {
        getSignatureStatuses: async () => {
          const status =
            options.statuses[
              Math.min(statusIndex, options.statuses.length - 1)
            ];
          statusIndex += 1;
          return status ?? null;
        },
        getBlockHeight: async () => {
          const heights = options.heights ?? [1n];
          const height = heights[Math.min(heightIndex, heights.length - 1)]!;
          heightIndex += 1;
          return height;
        },
      } as unknown as ISolanaRpc,
      noSigner,
    );
  }

  it("returns once the signature is confirmed", async () => {
    await confirmingService({
      statuses: [null, { err: null, confirmationStatus: "confirmed" }],
    }).confirmSignature(chainId, signature, 10n);
  });

  it("throws when the transaction lands and fails", async () => {
    await assert.rejects(
      confirmingService({
        statuses: [
          {
            err: { InstructionError: [0, "Custom"] },
            confirmationStatus: "confirmed",
          },
        ],
      }).confirmSignature(chainId, signature),
      /Transaction failed/,
    );
  });

  it("throws when the blockhash expires before confirmation", async () => {
    await assert.rejects(
      confirmingService({
        statuses: [null],
        heights: [11n],
      }).confirmSignature(chainId, signature, 10n),
      /expired before it was confirmed/,
    );
  });
});
