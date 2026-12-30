import {
  SolanaAddressUtils,
  type SolanaAccountAddress,
} from "@1shotapi/ows-types";
import {
  AccountRole,
  address,
  appendTransactionMessageInstructions,
  compileTransactionMessage,
  createNoopSigner,
  createTransactionMessage,
  getCompiledTransactionMessageEncoder,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  type Blockhash,
  type Instruction,
} from "@solana/kit";
import { getTransferSolInstruction } from "@solana-program/system";
import { TOKEN_PROGRAM_ADDRESS } from "@solana-program/token";

import type { ISolanaRelayerCapabilities } from "@/lib/interfaces/data/IOneshotRelayerRepository.ts";
import type { ISolanaBlockhash } from "@/lib/interfaces/data/ISolanaRpc.ts";

export const OWNER = SolanaAddressUtils.asAccountAddress(
  "EfTmjBoBCNgWDhr9wyndRvgLDLYVNJouefsZga2bpGGj",
);
export const RECIPIENT = SolanaAddressUtils.asAccountAddress(
  "Evp4FnMEtuGJpM6Wt1FmjNYxH9dvpEfmqSvsLG7tcvXh",
);
export const FEE_PAYER = SolanaAddressUtils.asAccountAddress(
  "AUcjGDgBSPi2uvJz6UfKRwPGiDbkFcsfyqiyAzhfrN5D",
);
export const SOURCE_TOKEN_ACCOUNT = SolanaAddressUtils.asAtaAddress(
  "GDWo63i1FXmp8UBWSaHmCSwbLSaeSpDumsVj1bLWfo8r",
);
export const MEMO_PROGRAM = address(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
);

/** Devnet USDC, as the Dev relayer configures it. */
export const USDC = {
  mint: SolanaAddressUtils.asMintAddress(
    "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
  ),
  symbol: "USDC",
  decimals: 6,
  tokenProgram: SolanaAddressUtils.asProgramAddress(TOKEN_PROGRAM_ADDRESS),
  feeReceiverTokenAccount: SolanaAddressUtils.asAtaAddress(
    "CPFuQ8TAuCF7UmhWiyihZBrZPMubdYofVLZUuE4yuVMY",
  ),
};

export const CAPABILITIES: ISolanaRelayerCapabilities = {
  feePayer: FEE_PAYER,
  tokens: [USDC],
  limits: {
    maxComputeUnitLimit: 400_000,
    maxComputeUnitPrice: 1_000_000n,
    maxSignatures: 3,
  },
};

export const BLOCKHASH: ISolanaBlockhash = {
  blockhash: "GfVcyD4kkTrj4bKc7WA9sZCin9JDbdT4Zkd3EittNR1W",
  lastValidBlockHeight: 1000n,
};

export function transferSol(lamports: bigint): Instruction {
  return getTransferSolInstruction({
    source: createNoopSigner(address(OWNER)),
    destination: address(RECIPIENT),
    amount: lamports,
  });
}

export function memo(text: string, signer?: SolanaAccountAddress): Instruction {
  return {
    programAddress: MEMO_PROGRAM,
    accounts: signer
      ? [{ address: address(signer), role: AccountRole.READONLY_SIGNER }]
      : [],
    data: new TextEncoder().encode(text),
  };
}

/** A compiled message as a host would send it: the owner is the fee payer. */
export function hostMessage(
  instructions: readonly Instruction[],
  version: "legacy" | 0 = 0,
): Uint8Array {
  const lifetime = {
    blockhash: BLOCKHASH.blockhash as Blockhash,
    lastValidBlockHeight: BLOCKHASH.lastValidBlockHeight,
  };
  const compiled = compileTransactionMessage(
    version === 0
      ? pipe(
          createTransactionMessage({ version: 0 }),
          (m) => setTransactionMessageFeePayer(address(OWNER), m),
          (m) => setTransactionMessageLifetimeUsingBlockhash(lifetime, m),
          (m) => appendTransactionMessageInstructions(instructions, m),
        )
      : pipe(
          createTransactionMessage({ version: "legacy" }),
          (m) => setTransactionMessageFeePayer(address(OWNER), m),
          (m) => setTransactionMessageLifetimeUsingBlockhash(lifetime, m),
          (m) => appendTransactionMessageInstructions(instructions, m),
        ),
  );
  return new Uint8Array(
    getCompiledTransactionMessageEncoder().encode(compiled),
  );
}
