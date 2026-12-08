import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { SolanaSendRequirements } from "@/lib/implementations/utils/SolanaSendRequirements.ts";
import { ESolanaSendAmountIssue } from "@/lib/types/enum/ESolanaSendAmountIssue.ts";
import { makeSolanaLamports } from "@/lib/types/primitives/SolanaLamports.ts";

const FEE = makeSolanaLamports(5_000n);
/** Mainnet rent-exempt minimum for a 0-byte system account. */
const RENT_MIN = makeSolanaLamports(890_880n);
const lamports = makeSolanaLamports;

function toNewAccount(): SolanaSendRequirements {
  return new SolanaSendRequirements(FEE, RENT_MIN, lamports(0n));
}

describe("SolanaSendRequirements.check", () => {
  // 0.001 SOL wallet sending to an empty address (the reported bug).
  const balance = lamports(1_000_000n);

  it("rejects 0.0009 SOL: the sender would keep dust below the minimum", () => {
    assert.equal(
      toNewAccount().check(balance, lamports(900_000n)),
      ESolanaSendAmountIssue.SenderBelowRentMinimum,
    );
  });

  it("rejects amounts too small to open the new recipient account", () => {
    assert.equal(
      toNewAccount().check(balance, lamports(100_000n)),
      ESolanaSendAmountIssue.RecipientBelowRentMinimum,
    );
  });

  it("accepts sending the whole balance minus the fee", () => {
    const requirements = toNewAccount();
    const max = requirements.maxSendLamports(balance);
    assert.equal(max, 995_000n);
    assert.equal(requirements.check(balance, max), null);
  });

  it("rejects amount plus fee above the balance", () => {
    assert.equal(
      toNewAccount().check(balance, lamports(996_000n)),
      ESolanaSendAmountIssue.InsufficientBalance,
    );
  });

  it("accepts a small send to an already-funded recipient when the sender keeps the minimum", () => {
    const requirements = new SolanaSendRequirements(
      FEE,
      RENT_MIN,
      lamports(2_000_000n),
    );
    assert.equal(
      requirements.check(lamports(2_000_000n), lamports(1_000n)),
      null,
    );
  });

  it("returns zero max when the balance cannot cover the fee", () => {
    assert.equal(toNewAccount().maxSendLamports(lamports(4_000n)), 0n);
  });
});

describe("SolanaSendRequirements.check without a SOL recipient (SPL / token accounts)", () => {
  const spend = new SolanaSendRequirements(FEE, RENT_MIN, null);
  /** Classic SPL token-account rent deposit. */
  const ATA_RENT = lamports(2_039_280n);

  it("rejects a fee-only SPL send that leaves SOL just under the minimum", () => {
    assert.equal(
      spend.check(lamports(895_000n), lamports(0n)),
      ESolanaSendAmountIssue.SenderBelowRentMinimum,
    );
  });

  it("accepts a fee-only SPL send that keeps the minimum", () => {
    assert.equal(spend.check(lamports(900_000n), lamports(0n)), null);
  });

  it("rejects creating a token account that leaves SOL dust", () => {
    assert.equal(
      spend.check(lamports(2_500_000n), ATA_RENT),
      ESolanaSendAmountIssue.SenderBelowRentMinimum,
    );
  });

  it("accepts creating a token account that empties SOL exactly", () => {
    assert.equal(spend.check(lamports(2_044_280n), ATA_RENT), null);
  });

  it("rejects when rent plus fee exceed the balance", () => {
    assert.equal(
      spend.check(lamports(2_000_000n), ATA_RENT),
      ESolanaSendAmountIssue.InsufficientBalance,
    );
  });
});

describe("SolanaSendRequirements.sponsored", () => {
  // The relayer pays the network fee, so the wallet's SOL is not charged one.
  const balance = lamports(1_000_000n);
  const sponsored = toNewAccount().sponsored();

  it("lets the whole balance be sent", () => {
    assert.equal(sponsored.feeLamports, 0n);
    assert.equal(sponsored.maxSendLamports(balance), balance);
    assert.equal(sponsored.check(balance, balance), null);
  });

  it("keeps the rent rules", () => {
    assert.equal(
      sponsored.check(balance, lamports(900_000n)),
      ESolanaSendAmountIssue.SenderBelowRentMinimum,
    );
    assert.equal(
      sponsored.check(balance, lamports(100_000n)),
      ESolanaSendAmountIssue.RecipientBelowRentMinimum,
    );
  });
});
