import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { SolanaChainId } from "@1shotapi/ows-types";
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

import { BLOCKHASH, OWNER, RECIPIENT, USDC } from "../../../fixtures/solana/relay.ts";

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

