import { toKitPartialSigner } from "@1shotapi/ows-signer-utils";
import {
  Base64String,
  SolanaAddressUtils,
  type SolanaAccountAddress,
  type SolanaATAAddress,
  type SolanaMintAddress,
} from "@1shotapi/ows-types";
import {
  address,
  appendTransactionMessageInstructions,
  createTransactionMessage,
  getBase64EncodedWireTransaction,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
  type Address,
  type Blockhash,
  type Instruction,
} from "@solana/kit";
import { getTransferSolInstruction } from "@solana-program/system";
import {
  findAssociatedTokenPda,
  getCloseAccountInstruction,
  getCreateAssociatedTokenIdempotentInstruction,
  getTransferCheckedInstruction,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";
import { formatUnits } from "viem";

import type {
  ISolanaCloseAtaResult,
  ISolanaEnsureAtaParams,
  ISolanaEnsureAtaResult,
  ISolanaSendParams,
  ISolanaSendResult,
  ISolanaSendSplParams,
  ISolanaSendSplResult,
  ISolanaService,
} from "../../interfaces/business/ISolanaService";
import type { ISolanaRpc } from "../../interfaces/data/ISolanaRpc";
import type { IOWSProvider } from "../../interfaces/utils/IOWSProvider";
import type { ISolanaSendRequirements } from "../../interfaces/utils/ISolanaSendRequirements";
import { ESolanaSendAmountIssue } from "../../types/enum/ESolanaSendAmountIssue";
import { SolanaSendAmountError } from "../../types/error";
import {
  makeSolanaLamports,
  type SolanaLamports,
} from "../../types/primitives/SolanaLamports";
import { SolanaSendRequirements } from "../utils/SolanaSendRequirements";

/**
 * Typical base fee for a simple legacy transfer (5000 lamports per signature).
 * Used only for UI fee display / insufficient-balance checks before build.
 */
const ESTIMATED_TRANSFER_FEE_LAMPORTS = 5_000n;

/**
 * Rent-exempt minimum for a classic SPL token account (~0.00203928 SOL).
 * Used for UI estimates; actual rent is determined on-chain by CreateIdempotent.
 */
const ATA_RENT_EXEMPT_LAMPORTS = 2_039_280n;

/** Token-2022 program id (mint owner when Token Extensions). */
const TOKEN_2022_PROGRAM_ADDRESS =
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb" as Address;

/**
 * In-wallet Solana balance + native SOL / SPL send via Alchemy JSON-RPC and
 * Kit instructions, signed by the Signing Layer.
 */
export class SolanaService implements ISolanaService {
  constructor(
    protected readonly solanaRpc: ISolanaRpc,
    protected readonly owsProvider: IOWSProvider,
  ) {}

  getBalance(
    chainId: ISolanaSendParams["chainId"],
    address: SolanaAccountAddress,
  ): Promise<SolanaLamports> {
    return this.solanaRpc.getBalance(chainId, address);
  }

  estimateAtaRentLamports(): SolanaLamports {
    return makeSolanaLamports(ATA_RENT_EXEMPT_LAMPORTS);
  }

  async getSendRequirements(
    chainId: ISolanaSendParams["chainId"],
    to: SolanaAccountAddress,
  ): Promise<ISolanaSendRequirements> {
    const [rentExemptMinimum, recipientBalance] = await Promise.all([
      this.solanaRpc.getMinimumBalanceForRentExemption(chainId, 0),
      this.solanaRpc.getBalance(chainId, to),
    ]);
    return new SolanaSendRequirements(
      makeSolanaLamports(ESTIMATED_TRANSFER_FEE_LAMPORTS),
      rentExemptMinimum,
      recipientBalance,
    );
  }

  async send(params: ISolanaSendParams): Promise<ISolanaSendResult> {
    const requirements = await this.getSendRequirements(
      params.chainId,
      params.to,
    );
    await this.assertCanSpend(
      params.chainId,
      params.from,
      requirements,
      params.amountLamports,
    );
    const feeLamports = requirements.feeLamports;

    const signer = await this.owsProvider.getSigner();
    const kitSigner = await toKitPartialSigner(signer, {
      accountAddress: params.from,
    });

    const { blockhash, lastValidBlockHeight } =
      await this.solanaRpc.getLatestBlockhash(params.chainId);

    const transfer = getTransferSolInstruction({
      source: kitSigner,
      destination: address(params.to),
      amount: params.amountLamports,
    });

    const message = pipe(
      createTransactionMessage({ version: 0 }),
      (m) => setTransactionMessageFeePayerSigner(kitSigner, m),
      (m) =>
        setTransactionMessageLifetimeUsingBlockhash(
          {
            blockhash: blockhash as Blockhash,
            lastValidBlockHeight,
          },
          m,
        ),
      (m) => appendTransactionMessageInstructions([transfer], m),
    );

    const signed = await signTransactionMessageWithSigners(message);
    const wire = Base64String(getBase64EncodedWireTransaction(signed));

    const signature = await this.solanaRpc.sendRawTransaction(
      params.chainId,
      wire,
    );

    return { signature, feeLamports };
  }

  /** Requirements for a transaction that sends no SOL to another wallet account. */
  protected async getSpendRequirements(
    chainId: ISolanaSendParams["chainId"],
  ): Promise<ISolanaSendRequirements> {
    return new SolanaSendRequirements(
      makeSolanaLamports(ESTIMATED_TRANSFER_FEE_LAMPORTS),
      await this.solanaRpc.getMinimumBalanceForRentExemption(chainId, 0),
      null,
    );
  }

  /**
   * Throws {@link SolanaSendAmountError} when `owner` spending `amountLamports`
   * plus the fee would break a balance or rent rule.
   */
  protected async assertCanSpend(
    chainId: ISolanaSendParams["chainId"],
    owner: SolanaAccountAddress,
    requirements: ISolanaSendRequirements,
    amountLamports: SolanaLamports,
  ): Promise<void> {
    const balance = await this.solanaRpc.getBalance(chainId, owner);
    const issue = requirements.check(balance, amountLamports);
    if (issue !== null) {
      throw new SolanaSendAmountError(
        issue,
        requirements,
        this.describeSendAmountIssue(issue, requirements),
      );
    }
  }

  /** English fallback; UI maps `SolanaSendAmountError.issue` to copy. */
  protected describeSendAmountIssue(
    issue: ESolanaSendAmountIssue,
    requirements: ISolanaSendRequirements,
  ): string {
    const minimumSol = formatUnits(requirements.rentExemptMinimumLamports, 9);
    switch (issue) {
      case ESolanaSendAmountIssue.InsufficientBalance:
        return "Insufficient SOL for amount, rent and network fee";
      case ESolanaSendAmountIssue.RecipientBelowRentMinimum:
        return `Recipient account would hold less than Solana's ${minimumSol} SOL rent-exempt minimum`;
      case ESolanaSendAmountIssue.SenderBelowRentMinimum:
        return `Your wallet would keep less than Solana's ${minimumSol} SOL rent-exempt minimum; it must keep at least ${minimumSol} SOL or be emptied completely`;
    }
  }

  async recipientAtaExists(
    chainId: ISolanaEnsureAtaParams["chainId"],
    owner: SolanaAccountAddress,
    mint: SolanaMintAddress,
  ): Promise<{ exists: boolean; ataAddress: SolanaATAAddress }> {
    const tokenProgram = await this.resolveTokenProgram(chainId, mint);
    const ataAddress = await this.deriveAta(owner, mint, tokenProgram);
    const exists = await this.solanaRpc.accountExists(chainId, ataAddress);
    return { exists, ataAddress };
  }

  async ensureAta(
    params: ISolanaEnsureAtaParams,
  ): Promise<ISolanaEnsureAtaResult> {
    const tokenProgram = await this.resolveTokenProgram(
      params.chainId,
      params.mint,
    );
    const ataAddress = await this.deriveAta(
      params.owner,
      params.mint,
      tokenProgram,
    );
    const exists = await this.solanaRpc.accountExists(
      params.chainId,
      ataAddress,
    );
    if (exists) {
      return {
        ataAddress,
        created: false,
        signature: null,
        rentLamports: makeSolanaLamports(0n),
      };
    }

    const rentLamports = this.estimateAtaRentLamports();
    await this.assertCanSpend(
      params.chainId,
      params.owner,
      await this.getSpendRequirements(params.chainId),
      rentLamports,
    );

    const signer = await this.owsProvider.getSigner();
    const kitSigner = await toKitPartialSigner(signer, {
      accountAddress: params.owner,
    });

    const { blockhash, lastValidBlockHeight } =
      await this.solanaRpc.getLatestBlockhash(params.chainId);

    const createIx = getCreateAssociatedTokenIdempotentInstruction({
      payer: kitSigner,
      ata: address(ataAddress),
      owner: address(params.owner),
      mint: address(params.mint),
      tokenProgram: tokenProgram,
    });

    const message = pipe(
      createTransactionMessage({ version: 0 }),
      (m) => setTransactionMessageFeePayerSigner(kitSigner, m),
      (m) =>
        setTransactionMessageLifetimeUsingBlockhash(
          {
            blockhash: blockhash as Blockhash,
            lastValidBlockHeight,
          },
          m,
        ),
      (m) =>
        appendTransactionMessageInstructions(
          [createIx as Instruction],
          m,
        ),
    );

    const signed = await signTransactionMessageWithSigners(message);
    const wire = Base64String(getBase64EncodedWireTransaction(signed));
    const signature = await this.solanaRpc.sendRawTransaction(
      params.chainId,
      wire,
    );

    return {
      ataAddress,
      created: true,
      signature,
      rentLamports,
    };
  }

  async sendSpl(params: ISolanaSendSplParams): Promise<ISolanaSendSplResult> {
    const tokenProgram = await this.resolveTokenProgram(
      params.chainId,
      params.mint,
    );
    const sourceAta = await this.deriveAta(
      params.from,
      params.mint,
      tokenProgram,
    );
    const destAta = await this.deriveAta(params.to, params.mint, tokenProgram);
    const destExists = await this.solanaRpc.accountExists(
      params.chainId,
      destAta,
    );

    const rentLamports = destExists
      ? makeSolanaLamports(0n)
      : this.estimateAtaRentLamports();
    const requirements = await this.getSpendRequirements(params.chainId);
    await this.assertCanSpend(
      params.chainId,
      params.from,
      requirements,
      rentLamports,
    );
    const feeLamports = requirements.feeLamports;

    const sourceExists = await this.solanaRpc.accountExists(
      params.chainId,
      sourceAta,
    );
    if (!sourceExists) {
      throw new Error("Sender token account does not exist — add the asset first");
    }

    const { amount: tokenBalance } = await this.solanaRpc.getTokenAccountBalance(
      params.chainId,
      sourceAta,
    );
    if (tokenBalance < params.amount) {
      throw new Error("Insufficient token balance");
    }

    const signer = await this.owsProvider.getSigner();
    const kitSigner = await toKitPartialSigner(signer, {
      accountAddress: params.from,
    });

    const { blockhash, lastValidBlockHeight } =
      await this.solanaRpc.getLatestBlockhash(params.chainId);

    const instructions: Instruction[] = [];
    if (!destExists) {
      instructions.push(
        getCreateAssociatedTokenIdempotentInstruction({
          payer: kitSigner,
          ata: address(destAta),
          owner: address(params.to),
          mint: address(params.mint),
          tokenProgram: tokenProgram,
        }) as Instruction,
      );
    }
    instructions.push(
      getTransferCheckedInstruction(
        {
          source: address(sourceAta),
          mint: address(params.mint),
          destination: address(destAta),
          authority: kitSigner,
          amount: params.amount,
          decimals: params.decimals,
        },
        { programAddress: tokenProgram },
      ) as Instruction,
    );

    const message = pipe(
      createTransactionMessage({ version: 0 }),
      (m) => setTransactionMessageFeePayerSigner(kitSigner, m),
      (m) =>
        setTransactionMessageLifetimeUsingBlockhash(
          {
            blockhash: blockhash as Blockhash,
            lastValidBlockHeight,
          },
          m,
        ),
      (m) => appendTransactionMessageInstructions(instructions, m),
    );

    const signed = await signTransactionMessageWithSigners(message);
    const wire = Base64String(getBase64EncodedWireTransaction(signed));
    const signature = await this.solanaRpc.sendRawTransaction(
      params.chainId,
      wire,
    );

    return {
      signature,
      feeLamports,
      createdRecipientAta: !destExists,
      rentLamports,
    };
  }

  async closeAta(
    params: ISolanaEnsureAtaParams,
  ): Promise<ISolanaCloseAtaResult> {
    const tokenProgram = await this.resolveTokenProgram(
      params.chainId,
      params.mint,
    );
    const ataAddress = await this.deriveAta(
      params.owner,
      params.mint,
      tokenProgram,
    );
    const exists = await this.solanaRpc.accountExists(
      params.chainId,
      ataAddress,
    );
    if (!exists) {
      throw new Error("Token account does not exist");
    }

    const { amount } = await this.solanaRpc.getTokenAccountBalance(
      params.chainId,
      ataAddress,
    );
    if (amount !== 0n) {
      throw new Error(
        "Token account must be empty before closing — send the balance first",
      );
    }

    const feeLamports = makeSolanaLamports(ESTIMATED_TRANSFER_FEE_LAMPORTS);
    const solBalance = await this.solanaRpc.getBalance(
      params.chainId,
      params.owner,
    );
    if (solBalance < feeLamports) {
      throw new Error("Insufficient SOL for network fee");
    }

    const signer = await this.owsProvider.getSigner();
    const kitSigner = await toKitPartialSigner(signer, {
      accountAddress: params.owner,
    });

    const { blockhash, lastValidBlockHeight } =
      await this.solanaRpc.getLatestBlockhash(params.chainId);

    const closeIx = getCloseAccountInstruction(
      {
        account: address(ataAddress),
        destination: address(params.owner),
        owner: kitSigner,
      },
      { programAddress: tokenProgram },
    );

    const message = pipe(
      createTransactionMessage({ version: 0 }),
      (m) => setTransactionMessageFeePayerSigner(kitSigner, m),
      (m) =>
        setTransactionMessageLifetimeUsingBlockhash(
          {
            blockhash: blockhash as Blockhash,
            lastValidBlockHeight,
          },
          m,
        ),
      (m) =>
        appendTransactionMessageInstructions([closeIx as Instruction], m),
    );

    const signed = await signTransactionMessageWithSigners(message);
    const wire = Base64String(getBase64EncodedWireTransaction(signed));
    const signature = await this.solanaRpc.sendRawTransaction(
      params.chainId,
      wire,
    );

    return {
      signature,
      feeLamports,
      rentReclaimedLamports: this.estimateAtaRentLamports(),
    };
  }

  protected async resolveTokenProgram(
    chainId: ISolanaEnsureAtaParams["chainId"],
    mint: SolanaMintAddress,
  ): Promise<Address> {
    const owner = await this.solanaRpc.getMintTokenProgram(chainId, mint);
    const ownerStr = String(owner);
    if (ownerStr === TOKEN_2022_PROGRAM_ADDRESS) {
      return TOKEN_2022_PROGRAM_ADDRESS;
    }
    if (ownerStr === TOKEN_PROGRAM_ADDRESS) {
      return TOKEN_PROGRAM_ADDRESS;
    }
    // Unknown owner — still try classic Token ATA derivation.
    return TOKEN_PROGRAM_ADDRESS;
  }

  protected async deriveAta(
    owner: SolanaAccountAddress,
    mint: SolanaMintAddress,
    tokenProgram: Address,
  ): Promise<SolanaATAAddress> {
    const [ata] = await findAssociatedTokenPda({
      owner: address(owner),
      mint: address(mint),
      tokenProgram,
    });
    return SolanaAddressUtils.asAtaAddress(ata);
  }
}
