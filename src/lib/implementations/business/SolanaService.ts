import { toKitPartialSigner } from "@1shotapi/ows-signer-utils";
import {
  Base64String,
  ConversionUtils,
  SolanaAddressUtils,
  type SolanaAccountAddress,
  type SolanaATAAddress,
  type SolanaMintAddress,
  type SolanaTransactionHash,
} from "@1shotapi/ows-types";
import {
  address,
  appendTransactionMessageInstructions,
  compileTransactionMessage,
  createNoopSigner,
  createTransactionMessage,
  getBase64EncodedWireTransaction,
  getCompiledTransactionMessageEncoder,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
  type Address,
  type Blockhash,
  type Instruction,
  type TransactionPartialSigner,
  type TransactionSigner,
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
  ISolanaAtaPlan,
  ISolanaCloseAtaResult,
  ISolanaEnsureAtaParams,
  ISolanaEnsureAtaResult,
  ISolanaNativeSendHook,
  ISolanaSendParams,
  ISolanaSendResult,
  ISolanaSendSplParams,
  ISolanaSendSplResult,
  ISolanaService,
  ISolanaSplSendPlan,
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

/** How often to ask whether a broadcast signature has confirmed. */
const CONFIRM_POLL_MS = 1_000;
/** Stop waiting after this many polls (~90s, past a blockhash lifetime). */
const CONFIRM_MAX_ATTEMPTS = 90;

/** Token-2022 program id (mint owner when Token Extensions). */
const TOKEN_2022_PROGRAM_ADDRESS =
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb" as Address;

interface ISolanaSplRoute {
  tokenProgram: Address;
  sourceAta: SolanaATAAddress;
  destAta: SolanaATAAddress;
  destExists: boolean;
  /** Rent the sender pays to create the recipient's token account, or 0. */
  rentLamports: SolanaLamports;
}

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

  estimateTransferFeeLamports(): SolanaLamports {
    return makeSolanaLamports(ESTIMATED_TRANSFER_FEE_LAMPORTS);
  }

  async getSendRequirements(
    chainId: ISolanaSendParams["chainId"],
    from: SolanaAccountAddress,
    to: SolanaAccountAddress,
  ): Promise<ISolanaSendRequirements> {
    const [feeLamports, rentExemptMinimum, recipientBalance] =
      await Promise.all([
        // The fee does not depend on the amount sent.
        this.networkFee(
          chainId,
          from,
          this.buildSendInstructions({
            chainId,
            from,
            to,
            amountLamports: makeSolanaLamports(1n),
          }),
        ),
        this.solanaRpc.getMinimumBalanceForRentExemption(chainId, 0),
        this.solanaRpc.getBalance(chainId, to),
      ]);
    return new SolanaSendRequirements(
      feeLamports,
      rentExemptMinimum,
      recipientBalance,
    );
  }

  async send(
    params: ISolanaSendParams,
    hook?: ISolanaNativeSendHook,
  ): Promise<ISolanaSendResult> {
    const requirements = await this.getSendRequirements(
      params.chainId,
      params.from,
      params.to,
    );
    await this.assertCanSpend(
      params.chainId,
      params.from,
      requirements,
      params.amountLamports,
    );

    const kitSigner = await this.kitSigner(params.from);
    const signature = await this.sendNatively(
      params.chainId,
      kitSigner,
      this.transferInstructions(params, kitSigner),
      hook,
    );
    return { signature, feeLamports: requirements.feeLamports };
  }

  async confirmSignature(
    chainId: ISolanaSendParams["chainId"],
    signature: SolanaTransactionHash,
    lastValidBlockHeight?: bigint,
  ): Promise<void> {
    for (let attempt = 0; attempt < CONFIRM_MAX_ATTEMPTS; attempt += 1) {
      const status = await this.solanaRpc.getSignatureStatuses(
        chainId,
        signature,
      );
      if (status?.err != null) {
        throw new Error(`Transaction failed: ${JSON.stringify(status.err)}`);
      }
      if (
        status?.confirmationStatus === "confirmed" ||
        status?.confirmationStatus === "finalized"
      ) {
        return;
      }
      if (lastValidBlockHeight !== undefined) {
        const height = await this.solanaRpc.getBlockHeight(chainId);
        if (height > lastValidBlockHeight) {
          throw new Error("The transaction expired before it was confirmed");
        }
      }
      await new Promise((resolve) => setTimeout(resolve, CONFIRM_POLL_MS));
    }
    throw new Error("Timed out waiting for the transaction to confirm");
  }

  buildSendInstructions(params: ISolanaSendParams): readonly Instruction[] {
    return this.transferInstructions(
      params,
      createNoopSigner(address(params.from)),
    );
  }

  async assertSponsoredSpend(
    chainId: ISolanaSendParams["chainId"],
    owner: SolanaAccountAddress,
    amountLamports: SolanaLamports,
  ): Promise<void> {
    const requirements = await this.getSpendRequirements(chainId);
    await this.assertCanSpend(
      chainId,
      owner,
      requirements.sponsored(),
      amountLamports,
    );
  }

  protected transferInstructions(
    params: ISolanaSendParams,
    source: TransactionSigner,
  ): Instruction[] {
    return [
      getTransferSolInstruction({
        source,
        destination: address(params.to),
        amount: params.amountLamports,
      }),
    ];
  }

  /** The Signing Layer as a Kit signer for `owner`. */
  protected async kitSigner(
    owner: SolanaAccountAddress,
  ): Promise<TransactionPartialSigner> {
    const signer = await this.owsProvider.getSigner();
    return toKitPartialSigner(signer, { accountAddress: owner });
  }

  /** Sign and send with `feePayer` paying the SOL network fee (no relayer). */
  protected async sendNatively(
    chainId: ISolanaSendParams["chainId"],
    feePayer: TransactionPartialSigner,
    instructions: readonly Instruction[],
    hook?: ISolanaNativeSendHook,
  ): Promise<SolanaTransactionHash> {
    const { blockhash, lastValidBlockHeight } =
      await this.solanaRpc.getLatestBlockhash(chainId);
    const message = pipe(
      createTransactionMessage({ version: 0 }),
      (m) => setTransactionMessageFeePayerSigner(feePayer, m),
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
    const signature = await this.solanaRpc.sendRawTransaction(
      chainId,
      Base64String(getBase64EncodedWireTransaction(signed)),
    );
    hook?.onBroadcast?.();
    await this.confirmSignature(chainId, signature, lastValidBlockHeight);
    return signature;
  }

  /**
   * Fee the network charges `feePayer` for `instructions`; the base fee of a
   * plain transfer when the RPC cannot say.
   */
  protected async networkFee(
    chainId: ISolanaSendParams["chainId"],
    feePayer: SolanaAccountAddress,
    instructions: readonly Instruction[],
  ): Promise<SolanaLamports> {
    try {
      const { blockhash, lastValidBlockHeight } =
        await this.solanaRpc.getLatestBlockhash(chainId);
      const compiled = compileTransactionMessage(
        pipe(
          createTransactionMessage({ version: 0 }),
          (m) => setTransactionMessageFeePayer(address(feePayer), m),
          (m) =>
            setTransactionMessageLifetimeUsingBlockhash(
              {
                blockhash: blockhash as Blockhash,
                lastValidBlockHeight,
              },
              m,
            ),
          (m) => appendTransactionMessageInstructions(instructions, m),
        ),
      );
      const fee = await this.solanaRpc.getFeeForMessage(
        chainId,
        ConversionUtils.bytesToBase64(
          new Uint8Array(
            getCompiledTransactionMessageEncoder().encode(compiled),
          ),
        ),
      );
      if (fee !== null) return fee;
    } catch {
      // Fall back to the base fee below.
    }
    return this.estimateTransferFeeLamports();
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
    const { tokenProgram, ataAddress, exists } = await this.resolveAta(params);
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

    const kitSigner = await this.kitSigner(params.owner);
    const signature = await this.sendNatively(params.chainId, kitSigner, [
      this.createAtaInstruction(params, tokenProgram, ataAddress, kitSigner),
    ]);

    return {
      ataAddress,
      created: true,
      signature,
      rentLamports,
    };
  }

  async buildEnsureAtaInstructions(
    params: ISolanaEnsureAtaParams,
  ): Promise<ISolanaAtaPlan> {
    const { tokenProgram, ataAddress, exists } = await this.resolveAta(params);
    return {
      ataAddress,
      exists,
      instructions: exists
        ? []
        : [
            this.createAtaInstruction(
              params,
              tokenProgram,
              ataAddress,
              createNoopSigner(address(params.owner)),
            ),
          ],
      rentLamports: exists
        ? makeSolanaLamports(0n)
        : this.estimateAtaRentLamports(),
    };
  }

  /** The owner's token account for the mint, and whether it is on chain. */
  protected async resolveAta(params: ISolanaEnsureAtaParams): Promise<{
    tokenProgram: Address;
    ataAddress: SolanaATAAddress;
    exists: boolean;
  }> {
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
    return { tokenProgram, ataAddress, exists };
  }

  /** `payer` is the owner: they fund the account's rent. */
  protected createAtaInstruction(
    params: ISolanaEnsureAtaParams,
    tokenProgram: Address,
    ataAddress: SolanaATAAddress,
    payer: TransactionSigner,
  ): Instruction {
    return getCreateAssociatedTokenIdempotentInstruction({
      payer,
      ata: address(ataAddress),
      owner: address(params.owner),
      mint: address(params.mint),
      tokenProgram,
    }) as Instruction;
  }

  async sendSpl(
    params: ISolanaSendSplParams,
    hook?: ISolanaNativeSendHook,
  ): Promise<ISolanaSendSplResult> {
    const [route, requirements] = await Promise.all([
      this.resolveSplRoute(params),
      this.getSpendRequirements(params.chainId),
    ]);
    await this.assertCanSpend(
      params.chainId,
      params.from,
      requirements,
      route.rentLamports,
    );
    await this.assertSplSendable(params, route);

    const kitSigner = await this.kitSigner(params.from);
    const signature = await this.sendNatively(
      params.chainId,
      kitSigner,
      this.splInstructions(params, route, kitSigner),
      hook,
    );

    return {
      signature,
      feeLamports: requirements.feeLamports,
      createdRecipientAta: !route.destExists,
      rentLamports: route.rentLamports,
    };
  }

  async buildSendSplInstructions(
    params: ISolanaSendSplParams,
  ): Promise<ISolanaSplSendPlan> {
    const route = await this.resolveSplRoute(params);
    await this.assertSplSendable(params, route);
    return {
      instructions: this.splInstructions(
        params,
        route,
        createNoopSigner(address(params.from)),
      ),
      createdRecipientAta: !route.destExists,
      rentLamports: route.rentLamports,
    };
  }

  /** Token accounts an SPL send moves between, and the rent it must pay. */
  protected async resolveSplRoute(
    params: ISolanaSendSplParams,
  ): Promise<ISolanaSplRoute> {
    const tokenProgram = await this.resolveTokenProgram(
      params.chainId,
      params.mint,
    );
    const [sourceAta, destAta] = await Promise.all([
      this.deriveAta(params.from, params.mint, tokenProgram),
      this.deriveAta(params.to, params.mint, tokenProgram),
    ]);
    const destExists = await this.solanaRpc.accountExists(
      params.chainId,
      destAta,
    );
    return {
      tokenProgram,
      sourceAta,
      destAta,
      destExists,
      rentLamports: destExists
        ? makeSolanaLamports(0n)
        : this.estimateAtaRentLamports(),
    };
  }

  protected async assertSplSendable(
    params: ISolanaSendSplParams,
    route: ISolanaSplRoute,
  ): Promise<void> {
    const sourceExists = await this.solanaRpc.accountExists(
      params.chainId,
      route.sourceAta,
    );
    if (!sourceExists) {
      throw new Error(
        "Sender token account does not exist — add the asset first",
      );
    }
    const { amount: tokenBalance } =
      await this.solanaRpc.getTokenAccountBalance(
        params.chainId,
        route.sourceAta,
      );
    if (tokenBalance < params.amount) {
      throw new Error("Insufficient token balance");
    }
  }

  /** `sender` is the transfer authority and pays rent for a new recipient account. */
  protected splInstructions(
    params: ISolanaSendSplParams,
    route: ISolanaSplRoute,
    sender: TransactionSigner,
  ): Instruction[] {
    const instructions: Instruction[] = [];
    if (!route.destExists) {
      instructions.push(
        getCreateAssociatedTokenIdempotentInstruction({
          payer: sender,
          ata: address(route.destAta),
          owner: address(params.to),
          mint: address(params.mint),
          tokenProgram: route.tokenProgram,
        }) as Instruction,
      );
    }
    instructions.push(
      getTransferCheckedInstruction(
        {
          source: address(route.sourceAta),
          mint: address(params.mint),
          destination: address(route.destAta),
          authority: sender,
          amount: params.amount,
          decimals: params.decimals,
        },
        { programAddress: route.tokenProgram },
      ) as Instruction,
    );
    return instructions;
  }

  async closeAta(
    params: ISolanaEnsureAtaParams,
  ): Promise<ISolanaCloseAtaResult> {
    const { tokenProgram, ataAddress } = await this.resolveClosableAta(params);

    const feeLamports = makeSolanaLamports(ESTIMATED_TRANSFER_FEE_LAMPORTS);
    const solBalance = await this.solanaRpc.getBalance(
      params.chainId,
      params.owner,
    );
    if (solBalance < feeLamports) {
      throw new Error("Insufficient SOL for network fee");
    }

    const kitSigner = await this.kitSigner(params.owner);
    const signature = await this.sendNatively(params.chainId, kitSigner, [
      this.closeAtaInstruction(params, tokenProgram, ataAddress, kitSigner),
    ]);

    return {
      signature,
      feeLamports,
      rentReclaimedLamports: this.estimateAtaRentLamports(),
    };
  }

  async buildCloseAtaInstructions(
    params: ISolanaEnsureAtaParams,
  ): Promise<readonly Instruction[]> {
    const { tokenProgram, ataAddress } = await this.resolveClosableAta(params);
    return [
      this.closeAtaInstruction(
        params,
        tokenProgram,
        ataAddress,
        createNoopSigner(address(params.owner)),
      ),
    ];
  }

  /** The owner's token account for the mint; throws unless it exists and is empty. */
  protected async resolveClosableAta(params: ISolanaEnsureAtaParams): Promise<{
    tokenProgram: Address;
    ataAddress: SolanaATAAddress;
  }> {
    const { tokenProgram, ataAddress, exists } = await this.resolveAta(params);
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
    return { tokenProgram, ataAddress };
  }

  /** The reclaimed rent goes to the owner. */
  protected closeAtaInstruction(
    params: ISolanaEnsureAtaParams,
    tokenProgram: Address,
    ataAddress: SolanaATAAddress,
    owner: TransactionSigner,
  ): Instruction {
    return getCloseAccountInstruction(
      {
        account: address(ataAddress),
        destination: address(params.owner),
        owner,
      },
      { programAddress: tokenProgram },
    ) as Instruction;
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
