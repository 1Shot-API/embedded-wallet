import {
  ChainUtils,
  ConversionUtils,
  EVMTransactionHash,
  SolanaAddressUtils,
  type EVMContractAddress,
  type HexString,
  type TransactionHash,
  type UriString,
  type EVMAccountAddress,
  type EVMChainId,
  type OWSChainId,
  type SolanaAccountAddress,
  type SolanaATAAddress,
  type SolanaChainId,
  type SolanaMintAddress,
} from "@1shotapi/ows-types";
import type { IBlockchainProvider } from "@1shotapi/ows-wallet-utils";
import { address } from "@solana/kit";
import {
  findAssociatedTokenPda,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";
import { erc20Abi } from "viem";

import type {
  IBridgeService,
  ICctpBridgePayment,
  ICctpBridgeQuote,
  ICctpBridgeResult,
  ICctpPollProgress,
  ICctpQuoteParams,
} from "../../interfaces/business/IBridgeService";
import type { ICCTPUtils } from "../../interfaces/business/utils/ICCTPUtils";
import type { ITransactionUtils } from "../../interfaces/business/utils/ITransactionUtils";
import type { IChainRepository } from "../../interfaces/data/IChainRepository";
import type {
  ICctpInFlightBurn,
  ICircleRepository,
} from "../../interfaces/data/ICircleRepository";
import type { IKnownAssetRepository } from "../../interfaces/data/IKnownAssetRepository";
import type { ISolanaRpc } from "../../interfaces/data/ISolanaRpc";
import type { ECircleDomainId } from "../../types/enum/ECircleDomainId";

const POLL_MS = 3000;
const MAX_POLL_ATTEMPTS = 400;

/**
 * Quote / execute / resume CCTP V2 USDC burns via Iris + the public relayer.
 * Destination mint is Circle’s Forwarding Service — never `receiveMessage`.
 */
export class BridgeService implements IBridgeService {
  constructor(
    protected readonly chainRepository: IChainRepository,
    protected readonly knownAssetRepository: IKnownAssetRepository,
    protected readonly circleRepository: ICircleRepository,
    protected readonly transactionUtils: ITransactionUtils,
    protected readonly cctpUtils: ICCTPUtils,
    protected readonly blockchain: IBlockchainProvider,
    protected readonly solanaRpc: ISolanaRpc,
  ) {}

  async listDestinations(sourceChainId: EVMChainId) {
    const source = await this.requireChain(sourceChainId);
    const chains = await this.chainRepository.list();
    return this.cctpUtils.listDestinations(chains, source);
  }

  async quote(params: ICctpQuoteParams): Promise<ICctpBridgeQuote> {
    if (params.amountAtoms <= 0n) {
      throw new Error("Bridge amount must be greater than zero");
    }

    const { dest, sourceUsdc, sourceRoute, destRoute } =
      await this.requireRoute(params.sourceChainId, params.destChainId);
    const usdcAddress = sourceUsdc.address as EVMContractAddress;

    let mintRecipientBytes32 = params.mintRecipientBytes32;
    let solanaHookData: HexString | undefined;
    if (!mintRecipientBytes32) {
      if (this.cctpUtils.isSolanaRoute(params.destChainId)) {
        if (!params.solanaRecipient) {
          throw new Error(
            "Solana destination requires a Solana recipient address",
          );
        }
        const destUsdc = await this.knownAssetRepository.getCctpBridgeAsset(
          ChainUtils.asSolanaChainId(params.destChainId),
        );
        if (!destUsdc) {
          throw new Error("No CCTP USDC catalog entry on Solana destination");
        }
        const ata = await deriveUsdcAta(
          params.solanaRecipient,
          destUsdc.address as SolanaMintAddress,
        );
        mintRecipientBytes32 = ConversionUtils.solanaAccountToBytes32(ata);
        solanaHookData = await this.resolveSolanaAtaSetupHook(
          params.destChainId,
          params.solanaRecipient,
          ata,
        );
      } else {
        mintRecipientBytes32 = ConversionUtils.addressToBytes32Hex(
          params.owner,
        );
      }
    }

    const fees = await this.fetchBurnFees(
      sourceRoute.irisBaseUrl,
      sourceRoute.domain,
      destRoute.domain,
      params.speed,
      params.amountAtoms,
      Boolean(solanaHookData),
    );
    const contracts = this.cctpUtils.getContracts(
      sourceRoute.domain,
      sourceRoute.networkType,
    );
    const allowance = await this.readAllowance(
      params.sourceChainId,
      usdcAddress,
      params.owner,
      contracts.tokenMessengerV2,
    );
    const burnCalldata = this.cctpUtils.encodeDepositForBurnWithHook({
      totalBurn: fees.totalBurn,
      destDomain: destRoute.domain,
      mintRecipientBytes32,
      burnToken: usdcAddress,
      maxFee: fees.maxFee,
      minFinalityThreshold: fees.minFinalityThreshold,
      ...(solanaHookData ? { hookData: solanaHookData } : {}),
    });
    const approveData = this.cctpUtils.encodeUsdcApprove(
      contracts.tokenMessengerV2,
      fees.totalBurn,
    );
    const relayerWork = this.cctpUtils.buildRelayerWork({
      allowance,
      totalBurn: fees.totalBurn,
      usdcAddress,
      tokenMessenger: contracts.tokenMessengerV2,
      approveData,
      burnData: burnCalldata,
    });
    const paymentQuote = await this.transactionUtils.quotePayment(
      params.sourceChainId,
      params.owner,
      relayerWork,
      usdcAddress,
    );

    return {
      sourceChainId: params.sourceChainId,
      destChainId: params.destChainId,
      amountAtoms: params.amountAtoms,
      speed: params.speed,
      owner: params.owner,
      mintRecipientBytes32,
      ...(params.solanaRecipient
        ? { solanaRecipient: params.solanaRecipient }
        : {}),
      sourceUsdc,
      destChain: dest,
      minFinalityThreshold: fees.minFinalityThreshold,
      forwardFee: fees.forwardFee,
      protocolFee: fees.protocolFee,
      maxFee: fees.maxFee,
      totalBurn: fees.totalBurn,
      netReceivedAtoms: params.amountAtoms,
      paymentQuote,
      burnCalldata,
      relayerWork,
    };
  }

  async execute(
    quote: ICctpBridgeQuote,
    payment: ICctpBridgePayment,
    onProgress?: (progress: ICctpPollProgress) => void,
  ): Promise<ICctpBridgeResult> {
    const { source, sourceUsdc, sourceRoute, destRoute } =
      await this.requireRoute(quote.sourceChainId, quote.destChainId);
    const usdcAddress = sourceUsdc.address as EVMContractAddress;

    const solanaHookData = await this.resolveSolanaAtaSetupHook(
      quote.destChainId,
      quote.solanaRecipient,
    );
    const fees = await this.fetchBurnFees(
      sourceRoute.irisBaseUrl,
      sourceRoute.domain,
      destRoute.domain,
      quote.speed,
      quote.amountAtoms,
      Boolean(solanaHookData),
    );
    const contracts = this.cctpUtils.getContracts(
      sourceRoute.domain,
      sourceRoute.networkType,
    );
    const allowance = await this.readAllowance(
      quote.sourceChainId,
      usdcAddress,
      quote.owner,
      contracts.tokenMessengerV2,
    );
    const burnData = this.cctpUtils.encodeDepositForBurnWithHook({
      totalBurn: fees.totalBurn,
      destDomain: destRoute.domain,
      mintRecipientBytes32: quote.mintRecipientBytes32,
      burnToken: usdcAddress,
      maxFee: fees.maxFee,
      minFinalityThreshold: fees.minFinalityThreshold,
      ...(solanaHookData ? { hookData: solanaHookData } : {}),
    });
    const approveData = this.cctpUtils.encodeUsdcApprove(
      contracts.tokenMessengerV2,
      fees.totalBurn,
    );
    const work = this.cctpUtils.buildRelayerWork({
      allowance,
      totalBurn: fees.totalBurn,
      usdcAddress,
      tokenMessenger: contracts.tokenMessengerV2,
      approveData,
      burnData,
    });

    const submitted = await this.transactionUtils.sendViaRelayer({
      chainId: quote.sourceChainId,
      work,
      paymentToken: payment.paymentToken,
      feeAtoms: payment.feeAtoms,
      ...(payment.paymentChainId
        ? { paymentChainId: payment.paymentChainId }
        : {}),
      relayerUrl: source.relayerUrl,
      // Bridge modal stays open through Iris mint polling after the burn.
      retainDisplayDuringSubmit: true,
      // Cache RelayerAuth from the burn ceremony so post-burn tracked-asset
      // sync (unencrypted) does not need a second passkey.
      prefetchRelayerVaultAssertion: true,
    });

    const burnTxHash = EVMTransactionHash(
      submitted.transactionHash as `0x${string}`,
    );
    const inFlight: ICctpInFlightBurn = {
      burnTxHash,
      sourceDomain: sourceRoute.domain,
      sourceChainId: quote.sourceChainId,
      destChainId: quote.destChainId,
      amountAtoms: quote.amountAtoms,
      address: quote.owner,
    };
    this.circleRepository.saveInFlight(inFlight);
    onProgress?.({ burnTxHash });

    const forwardTxHash = await this.pollUntilForwarded(inFlight, onProgress);
    return {
      burnTxHash,
      forwardTxHash,
    };
  }

  async resume(owner: EVMAccountAddress): Promise<ICctpInFlightBurn | null> {
    return this.circleRepository.loadInFlight(owner);
  }

  async pollUntilForwarded(
    inFlight: ICctpInFlightBurn,
    onProgress?: (progress: ICctpPollProgress) => void,
  ): Promise<TransactionHash> {
    const sourceRoute = this.cctpUtils.requireRoute(inFlight.sourceChainId);
    onProgress?.({ burnTxHash: inFlight.burnTxHash });

    for (let i = 0; i < MAX_POLL_ATTEMPTS; i += 1) {
      const message = await this.circleRepository.getMessageByBurnTx(
        sourceRoute.irisBaseUrl,
        inFlight.sourceDomain,
        inFlight.burnTxHash,
      );
      const hash = message?.forwardTxHash;
      if (hash) {
        onProgress?.({
          burnTxHash: inFlight.burnTxHash,
          forwardTxHash: hash,
        });
        this.circleRepository.clearInFlight(inFlight.address);
        return hash;
      }
      await sleep(POLL_MS);
    }

    throw new Error("Timed out waiting for Circle to mint on the destination");
  }

  private async fetchBurnFees(
    irisBaseUrl: UriString,
    sourceDomain: ECircleDomainId,
    destDomain: ECircleDomainId,
    speed: ICctpQuoteParams["speed"],
    amountAtoms: bigint,
    includeRecipientSetup = false,
  ) {
    const rows = await this.circleRepository.getForwardingFees(
      irisBaseUrl,
      sourceDomain,
      destDomain,
      includeRecipientSetup ? { includeRecipientSetup: true } : undefined,
    );
    const minFinalityThreshold =
      this.cctpUtils.finalityThresholdForSpeed(speed);
    const row = this.cctpUtils.pickFeeForThreshold(rows, minFinalityThreshold);
    return {
      minFinalityThreshold,
      ...this.cctpUtils.computeBurnFees(amountAtoms, row),
    };
  }

  /**
   * Solana Forwarding fails (no mint / forever-pending) when the USDC ATA is
   * missing unless Iris fees and hook data request recipient ATA setup.
   */
  private async resolveSolanaAtaSetupHook(
    destChainId: OWSChainId,
    solanaRecipient: SolanaAccountAddress | undefined,
    knownAta?: SolanaATAAddress,
  ): Promise<HexString | undefined> {
    if (!this.cctpUtils.isSolanaRoute(destChainId) || !solanaRecipient) {
      return undefined;
    }
    const solChainId = ChainUtils.asSolanaChainId(destChainId);
    const destUsdc =
      await this.knownAssetRepository.getCctpBridgeAsset(solChainId);
    if (!destUsdc) {
      throw new Error("No CCTP USDC catalog entry on Solana destination");
    }
    const ata =
      knownAta ??
      (await deriveUsdcAta(
        solanaRecipient,
        destUsdc.address as SolanaMintAddress,
      ));
    const needsSetup = await this.needsSolanaAtaSetup(solChainId, ata);
    if (!needsSetup) {
      return undefined;
    }
    return this.cctpUtils.encodeSolanaAtaSetupForwardHook(solanaRecipient);
  }

  private async needsSolanaAtaSetup(
    chainId: SolanaChainId,
    ata: SolanaATAAddress,
  ): Promise<boolean> {
    try {
      return !(await this.solanaRpc.accountExists(chainId, ata));
    } catch {
      // Fail closed — quote/setup for ATA creation rather than a stuck burn.
      return true;
    }
  }

  private async readAllowance(
    chainId: EVMChainId,
    usdc: EVMContractAddress,
    owner: EVMAccountAddress,
    spender: EVMAccountAddress,
  ): Promise<bigint> {
    const client = this.blockchain.getPublicClient(chainId);
    try {
      return await client.readContract({
        address: usdc,
        abi: erc20Abi,
        functionName: "allowance",
        args: [owner, spender],
      });
    } catch {
      return 0n;
    }
  }

  private async requireChain(chainId: EVMChainId) {
    const chain = await this.chainRepository.get(chainId);
    if (!chain) {
      throw new Error(`Unsupported chain: ${chainId}`);
    }
    if (!chain.useRelayer) {
      throw new Error(`Chain ${chainId} does not support the 1Shot relayer`);
    }
    return chain;
  }

  private async requireRoute(
    sourceChainId: EVMChainId,
    destChainId: OWSChainId,
  ) {
    const source = await this.requireChain(sourceChainId);
    const dest = await this.chainRepository.get(destChainId);
    if (!dest) {
      throw new Error(`Unsupported destination chain: ${destChainId}`);
    }
    if (!this.cctpUtils.isValidDestination(source, dest)) {
      throw new Error(
        "Destination must be a same-network CCTP chain other than the source",
      );
    }
    const sourceUsdc =
      await this.knownAssetRepository.getCctpBridgeAsset(sourceChainId);
    if (!sourceUsdc) {
      throw new Error(`No CCTP USDC on ${source.label}`);
    }
    // Dest Solana must also have a CCTP USDC catalog entry (for mint/ATA).
    if (ChainUtils.isSolanaChainId(destChainId)) {
      const destUsdc =
        await this.knownAssetRepository.getCctpBridgeAsset(destChainId);
      if (!destUsdc) {
        throw new Error(`No CCTP USDC on ${dest.label}`);
      }
    }
    return {
      source,
      dest,
      sourceUsdc,
      sourceRoute: this.cctpUtils.requireRoute(sourceChainId),
      destRoute: this.cctpUtils.requireRoute(destChainId),
    };
  }
}

async function deriveUsdcAta(
  owner: string,
  mint: SolanaMintAddress,
): Promise<ReturnType<typeof SolanaAddressUtils.asAtaAddress>> {
  const [ata] = await findAssociatedTokenPda({
    owner: address(owner),
    mint: address(mint),
    tokenProgram: TOKEN_PROGRAM_ADDRESS,
  });
  return SolanaAddressUtils.asAtaAddress(ata);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
