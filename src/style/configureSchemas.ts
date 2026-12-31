import { z } from "zod";

/** Link targets a host may configure: `http:` / `https:` only. */
const HTTP_PROTOCOL = /^https?$/;

/**
 * Definitive `configure` / style shapes for the Branding Layer.
 *
 * Resolved copy/theme types are `z.infer` of these schemas. The RPC patch
 * schema is built with `.partial()` so hosts may omit any key, minus the
 * wallet-owned risk copy in {@link WALLET_OWNED_COPY_PATHS}. Do not
 * re-declare parallel interfaces in `types.ts` — extend the schema here.
 */

export const styleThemeSchema = z.strictObject({
  primary: z.string(),
  primaryForeground: z.string(),
  background: z.string(),
  foreground: z.string(),
  muted: z.string(),
  mutedForeground: z.string(),
  border: z.string(),
  accent: z.string(),
  accentForeground: z.string(),
  radius: z.string(),
  fontSans: z.string(),
});

export const styleCopyAccountSchema = z.strictObject({
  selectNetworkTitle: z.string(),
  selectNetworkCancelLabel: z.string(),
  copyAddressLabel: z.string(),
  addressCopiedLabel: z.string(),
  addressCopyFailedLabel: z.string(),
});

export const styleCopyConnectSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  rejectLabel: z.string(),
  continueLabel: z.string(),
});

export const styleCopyWalletSetupSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  cancelLabel: z.string(),
  loginLabel: z.string(),
  createLabel: z.string(),
  passkeyTimeoutError: z.string(),
  passkeyFailedError: z.string(),
});

export const styleCopyPasskeyNameSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  fieldLabel: z.string(),
  placeholder: z.string(),
  emptyError: z.string(),
  termsAcceptancePrefix: z.string(),
  termsOfServiceLabel: z.string(),
  termsAcceptanceJoiner: z.string(),
  privacyPolicyLabel: z.string(),
  termsAcceptanceError: z.string(),
  /** Rendered as links — http(s) only, so a host cannot supply other schemes. */
  termsOfServiceUrl: z.url({ protocol: HTTP_PROTOCOL }),
  privacyPolicyUrl: z.url({ protocol: HTTP_PROTOCOL }),
  cancelLabel: z.string(),
  continueLabel: z.string(),
});

export const styleCopyPersonalSignSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  networkLabel: z.string(),
  accountLabel: z.string(),
  messageLabel: z.string(),
  rejectLabel: z.string(),
  signLabel: z.string(),
  signingHint: z.string(),
});

export const styleCopySolanaSignSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  networkLabel: z.string(),
  accountLabel: z.string(),
  messageLabel: z.string(),
  rejectLabel: z.string(),
  signLabel: z.string(),
  signingHint: z.string(),
});

export const styleCopySolanaSignAndSendSchema = z.strictObject({
  titleSign: z.string(),
  titleSignAndSend: z.string(),
  bodySign: z.string(),
  bodySignAndSend: z.string(),
  networkLabel: z.string(),
  accountLabel: z.string(),
  feePayerLabel: z.string(),
  /** Fee payer heading when the 1Shot Relayer pays the network fee. */
  relayerFeePayerLabel: z.string(),
  instructionsLabel: z.string(),
  /**
   * Instruction the wallet adds to pay the 1Shot Relayer. `{fee}` = amount,
   * `{symbol}` = payment token.
   */
  relayerFeeInstruction: z.string(),
  simulationWarning: z.string(),
  durableNonceWarning: z.string(),
  rejectLabel: z.string(),
  signLabel: z.string(),
  signAndSendLabel: z.string(),
  signingHint: z.string(),
  submittingHint: z.string(),
});

export const styleCopySiweSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  networkLabel: z.string(),
  signingInWithLabel: z.string(),
  messageLabel: z.string(),
  uriLabel: z.string(),
  versionLabel: z.string(),
  nonceLabel: z.string(),
  issuedAtLabel: z.string(),
  expirationTimeLabel: z.string(),
  notBeforeLabel: z.string(),
  resourcesLabel: z.string(),
  rejectLabel: z.string(),
  signLabel: z.string(),
  signingHint: z.string(),
  /** Wallet-owned: shown when the message `domain` is not the requesting site. */
  domainMismatchWarning: z.string(),
});

export const styleCopySiwsSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  networkLabel: z.string(),
  signingInWithLabel: z.string(),
  messageLabel: z.string(),
  uriLabel: z.string(),
  versionLabel: z.string(),
  nonceLabel: z.string(),
  issuedAtLabel: z.string(),
  expirationTimeLabel: z.string(),
  notBeforeLabel: z.string(),
  resourcesLabel: z.string(),
  rejectLabel: z.string(),
  signLabel: z.string(),
  signingHint: z.string(),
  /** Wallet-owned: shown when the message `domain` is not the requesting site. */
  domainMismatchWarning: z.string(),
});

export const styleCopyTypedDataSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  networkLabel: z.string(),
  requestFromLabel: z.string(),
  accountLabel: z.string(),
  interactingWithLabel: z.string(),
  primaryTypeLabel: z.string(),
  messageSectionLabel: z.string(),
  rejectLabel: z.string(),
  signLabel: z.string(),
  signingHint: z.string(),
});

export const styleCopySendTransactionSchema = z.strictObject({
  title: z.string(),
  accountLabel: z.string(),
  contractLabel: z.string(),
  contractCreationLabel: z.string(),
  valueLabel: z.string(),
  dataLabel: z.string(),
  chainLabel: z.string(),
  rejectLabel: z.string(),
  signLabel: z.string(),
});

export const styleCopyClearSigningSchema = z.strictObject({
  moreDetailsLabel: z.string(),
  rawTransactionLabel: z.string(),
  rawMessageLabel: z.string(),
  nativeValueLabel: z.string(),
  provenanceText: z.string(),
});

export const styleCopySendCallsSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  callLabel: z.string(),
  rejectLabel: z.string(),
  signLabel: z.string(),
});

export const styleCopyShowCallsStatusSchema = z.strictObject({
  title: z.string(),
  closeLabel: z.string(),
  pendingLabel: z.string(),
  confirmedLabel: z.string(),
  failedLabel: z.string(),
  revertedLabel: z.string(),
  callLabel: z.string(),
});

export const styleCopyConfirmTransferSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  amountLabel: z.string(),
  tokenLabel: z.string(),
  receiverLabel: z.string(),
  intentLabel: z.string(),
  chainLabel: z.string(),
  rejectLabel: z.string(),
  confirmLabel: z.string(),
});

export const styleCopyConfirmApproveSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  spenderLabel: z.string(),
  intentLabel: z.string(),
});

export const styleCopyOnrampSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  destinationLabel: z.string(),
  closeLabel: z.string(),
  openLabel: z.string(),
  reopenLabel: z.string(),
  loadingLabel: z.string(),
  preparingLabel: z.string(),
  popupReadyBody: z.string(),
  popupOpenedBody: z.string(),
});

export const styleCopyTransferTokensSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  amountLabel: z.string(),
  amountPlaceholder: z.string(),
  recipientLabel: z.string(),
  recipientPlaceholder: z.string(),
  scanQrLabel: z.string(),
  cancelLabel: z.string(),
  sendLabel: z.string(),
  invalidAmountError: z.string(),
  insufficientBalanceError: z.string(),
  invalidAddressError: z.string(),
  sendFailedError: z.string(),
  sentTitle: z.string(),
  sentBody: z.string(),
  hashLabel: z.string(),
  copyHashLabel: z.string(),
  hashCopiedLabel: z.string(),
  hashCopyFailedLabel: z.string(),
  viewOnExplorerLabel: z.string(),
  doneLabel: z.string(),
});

export const styleCopySendNativeTokenSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  amountLabel: z.string(),
  amountPlaceholder: z.string(),
  maxLabel: z.string(),
  recipientLabel: z.string(),
  recipientPlaceholder: z.string(),
  scanQrLabel: z.string(),
  feeLabel: z.string(),
  feeEstimatingLabel: z.string(),
  feeEstimateFailedError: z.string(),
  youSendLabel: z.string(),
  theyReceiveLabel: z.string(),
  cancelLabel: z.string(),
  sendLabel: z.string(),
  invalidAmountError: z.string(),
  insufficientBalanceError: z.string(),
  invalidAddressError: z.string(),
  sendFailedError: z.string(),
});

export const styleCopyCctpBridgeSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  confirmTitle: z.string(),
  confirmBody: z.string(),
  amountLabel: z.string(),
  amountPlaceholder: z.string(),
  sourceChainLabel: z.string(),
  destinationLabel: z.string(),
  destinationPlaceholder: z.string(),
  speedLabel: z.string(),
  speedFastLabel: z.string(),
  speedSlowLabel: z.string(),
  recipientLabel: z.string(),
  recipientHint: z.string(),
  solanaRecipientPlaceholder: z.string(),
  solanaRecipientHint: z.string(),
  invalidSolanaRecipientError: z.string(),
  getQuoteLabel: z.string(),
  confirmLabel: z.string(),
  cancelLabel: z.string(),
  backLabel: z.string(),
  retryLabel: z.string(),
  transferAmountLabel: z.string(),
  forwardFeeLabel: z.string(),
  protocolFeeLabel: z.string(),
  cctpFeeLabel: z.string(),
  relayerFeeLabel: z.string(),
  totalBurnLabel: z.string(),
  netReceivedLabel: z.string(),
  quotingLabel: z.string(),
  submittingLabel: z.string(),
  pollingLabel: z.string(),
  sourceHashLabel: z.string(),
  destHashLabel: z.string(),
  successTitle: z.string(),
  successBody: z.string(),
  quoteFailedError: z.string(),
  submitFailedError: z.string(),
  timeoutError: z.string(),
  insufficientBalanceError: z.string(),
  invalidAmountError: z.string(),
  noDestinationError: z.string(),
  viewOnExplorerLabel: z.string(),
  doneLabel: z.string(),
});

/** Solana → EVM CCTP bridge (no relayer fee strings). */
export const styleCopySolanaBridgeSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  confirmTitle: z.string(),
  confirmBody: z.string(),
  amountLabel: z.string(),
  amountPlaceholder: z.string(),
  sourceChainLabel: z.string(),
  destinationLabel: z.string(),
  destinationPlaceholder: z.string(),
  speedLabel: z.string(),
  speedFastLabel: z.string(),
  speedSlowLabel: z.string(),
  recipientLabel: z.string(),
  recipientHint: z.string(),
  evmRecipientPlaceholder: z.string(),
  invalidEvmRecipientError: z.string(),
  getQuoteLabel: z.string(),
  confirmLabel: z.string(),
  cancelLabel: z.string(),
  backLabel: z.string(),
  retryLabel: z.string(),
  transferAmountLabel: z.string(),
  forwardFeeLabel: z.string(),
  protocolFeeLabel: z.string(),
  totalBurnLabel: z.string(),
  netReceivedLabel: z.string(),
  solNetworkFeeHint: z.string(),
  /** Shown instead of `solNetworkFeeHint` when the 1Shot Relayer is paid in a token. */
  relayerRentHint: z.string(),
  quotingLabel: z.string(),
  submittingLabel: z.string(),
  pollingLabel: z.string(),
  sourceHashLabel: z.string(),
  destHashLabel: z.string(),
  successTitle: z.string(),
  successBody: z.string(),
  quoteFailedError: z.string(),
  submitFailedError: z.string(),
  timeoutError: z.string(),
  insufficientBalanceError: z.string(),
  invalidAmountError: z.string(),
  noDestinationError: z.string(),
  viewOnExplorerLabel: z.string(),
  doneLabel: z.string(),
});

export const styleCopyGrantExecutionPermissionSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  permissionKindLabel: z.string(),
  amountLabel: z.string(),
  transferWindowLabel: z.string(),
  justificationLabel: z.string(),
  viewOnExplorerLabel: z.string(),
  advancedLabel: z.string(),
  hostLabel: z.string(),
  toLabel: z.string(),
  chainLabel: z.string(),
  permissionTypeLabel: z.string(),
  tokenLabel: z.string(),
  periodAmountLabel: z.string(),
  periodAmountPlaceholder: z.string(),
  periodDurationLabel: z.string(),
  periodDurationPlaceholder: z.string(),
  periodDurationHint: z.string(),
  startLabel: z.string(),
  endLabel: z.string(),
  memoLabel: z.string(),
  memoPlaceholder: z.string(),
  invalidAmountError: z.string(),
  invalidDurationError: z.string(),
  rejectLabel: z.string(),
  nextLabel: z.string(),
  grantLabel: z.string(),
  appendedCaveatKindLabel: z.string().optional(),
});

export const styleCopyGrantLiFiSwapPermissionSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  quoteNote: z.string(),
  permissionKindLabel: z.string(),
  amountLabel: z.string(),
  transferWindowLabel: z.string(),
  endLabel: z.string(),
  viewOnExplorerLabel: z.string(),
  hostLabel: z.string(),
  toLabel: z.string(),
  chainLabel: z.string(),
  permissionTypeLabel: z.string(),
  tokenLabel: z.string(),
  periodAmountLabel: z.string(),
  periodAmountPlaceholder: z.string(),
  periodDurationLabel: z.string(),
  periodDurationPlaceholder: z.string(),
  periodDurationHint: z.string(),
  startLabel: z.string(),
  slippageLabel: z.string(),
  slippageHint: z.string(),
  lifiDiamondLabel: z.string(),
  quoteSignerLabel: z.string(),
  outputAssetLabel: z.string(),
  outputRecipientLabel: z.string(),
  destinationChainLabel: z.string(),
  memoLabel: z.string(),
  memoPlaceholder: z.string(),
  invalidAmountError: z.string(),
  invalidDurationError: z.string(),
  invalidSlippageError: z.string(),
  rejectLabel: z.string(),
  nextLabel: z.string(),
  grantLabel: z.string(),
});

export const styleCopyGrantLiFiApprovePermissionSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  warning: z.string(),
  permissionKindLabel: z.string(),
  viewOnExplorerLabel: z.string(),
  hostLabel: z.string(),
  toLabel: z.string(),
  chainLabel: z.string(),
  permissionTypeLabel: z.string(),
  tokenLabel: z.string(),
  spenderLabel: z.string(),
  memoLabel: z.string(),
  memoPlaceholder: z.string(),
  rejectLabel: z.string(),
  nextLabel: z.string(),
  grantLabel: z.string(),
});

export const styleCopyGrantKitScopeTermsSchema = z.strictObject({
  erc20TransferKindLabel: z.string(),
  erc20StreamingKindLabel: z.string(),
  nativeTransferKindLabel: z.string(),
  nativeStreamingKindLabel: z.string(),
  nativePeriodTransferKindLabel: z.string(),
  erc721TransferKindLabel: z.string(),
  ownershipTransferKindLabel: z.string(),
  functionCallKindLabel: z.string(),
  tokenLabel: z.string(),
  maxAmountLabel: z.string(),
  streamDurationLabel: z.string(),
  amountPerPeriodLabel: z.string(),
  resetPeriodLabel: z.string(),
  startsLabel: z.string(),
  nftContractLabel: z.string(),
  tokenIdLabel: z.string(),
  contractLabel: z.string(),
  newOwnerLabel: z.string(),
  newOwnerAnyLabel: z.string(),
  ownershipWarning: z.string(),
  allowedContractsLabel: z.string(),
  allowedFunctionsLabel: z.string(),
  maxValueLabel: z.string(),
  pinnedParametersLabel: z.string(),
});

export const styleCopyCancelDelegationSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  hostLabel: z.string(),
  chainLabel: z.string(),
  rejectLabel: z.string(),
  confirmLabel: z.string(),
  signingMessage: z.string(),
  waitingMessage: z.string(),
  skipOnchainLabel: z.string(),
  skipOnchainAcknowledgement: z.string(),
  insufficientBalanceError: z.string(),
});

export const styleCopyActivateOfflinePermissionsSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  chainsLabel: z.string(),
  payFromLabel: z.string(),
  feeLabel: z.string(),
  insufficientBalanceError: z.string(),
  noUsdcError: z.string(),
  rejectLabel: z.string(),
  confirmLabel: z.string(),
});

/** Shared relayer TX confirm phases (estimate → sign → final fee → submit). */
/** Network fee section: fee estimate and the "Pay with" choice. */
export const styleCopyPaymentFeeSchema = z.strictObject({
  /** Heading when the 1Shot Relayer is paid in a token. */
  title: z.string(),
  /** Heading when the network fee is paid in the chain's native asset. */
  nativeTitle: z.string(),
  estimatedFeeLabel: z.string(),
  finalFeeLabel: z.string(),
  payWithLabel: z.string(),
  selectTokenPlaceholder: z.string(),
  /** `{chainLabel}` = chain the fee is paid on, when not the transaction's chain. */
  paidOnNotice: z.string(),
  /** Suffix after a token symbol. `{chainLabel}` = the token's chain. */
  tokenChainLabel: z.string(),
  /** `{symbol}` = payment token, `{chainLabel}` = its chain. */
  payWithSummary: z.string(),
  quoteFailedError: z.string(),
  quoteUpdatingLabel: z.string(),
  /** `{seconds}` = seconds until the quote refreshes. */
  quoteValidLabel: z.string(),
  /** `{symbol}` = payment token the balance cannot cover the fee in. */
  insufficientTokenError: z.string(),
  /**
   * Sending the token the fee is paid in. `{fee}` = fee amount,
   * `{symbol}` = token.
   */
  amountPlusFeeError: z.string(),
  /**
   * Why the 1Shot Relayer cannot sponsor a Solana transaction, shown when
   * the native asset is the only way to pay. `{symbol}` = native asset.
   */
  blockedFormatNotice: z.string(),
  blockedDurableNonceNotice: z.string(),
  blockedTooLargeNotice: z.string(),
});

export const styleCopyRelayerSubmitSchema = z.strictObject({
  finalFeeNotice: z.string(),
  signingMessage: z.string(),
  /** Batch accepted by the relayer; the host polls chain status. */
  submittedMessage: z.string(),
  waitingMessage: z.string(),
});

export const styleCopyPasskeyPromptEntrySchema = z.strictObject({
  title: z.string(),
  body: z.string(),
});

export const styleCopyPasskeyPromptSchema = z.strictObject({
  unlock: styleCopyPasskeyPromptEntrySchema,
  create: styleCopyPasskeyPromptEntrySchema,
  sign: styleCopyPasskeyPromptEntrySchema,
  encrypt: styleCopyPasskeyPromptEntrySchema,
  decrypt: styleCopyPasskeyPromptEntrySchema,
  relayerAuth: styleCopyPasskeyPromptEntrySchema,
  walletUpgrade: styleCopyPasskeyPromptEntrySchema,
  approveTransaction: styleCopyPasskeyPromptEntrySchema,
  adjustFee: styleCopyPasskeyPromptEntrySchema,
  backup: styleCopyPasskeyPromptEntrySchema,
  exportPrivateKey: styleCopyPasskeyPromptEntrySchema,
});

export const styleCopyCredentialOfferSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  offeredHeading: z.string(),
  passkeyNote: z.string(),
  rejectLabel: z.string(),
  acceptLabel: z.string(),
});

export const styleCopyCredentialPresentationSchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  credentialDetail: z.string(),
  claimsHeading: z.string(),
  passkeyNote: z.string(),
  rejectLabel: z.string(),
  shareLabel: z.string(),
});

export const styleCopyCredentialsSchema = z.strictObject({
  tabLabel: z.string(),
  emptyCountLabel: z.string(),
  countLabel: z.string(),
  refreshLabel: z.string(),
  loadingBody: z.string(),
  emptyBody: z.string(),
  loadFailedError: z.string(),
  refreshFailedError: z.string(),
  notFoundError: z.string(),
  openFailedError: z.string(),
  typeColumn: z.string(),
  issuerColumn: z.string(),
  issuedColumn: z.string(),
  viewLabel: z.string(),
  detailFallbackTitle: z.string(),
  detailDescription: z.string(),
  issuerLabel: z.string(),
  formatLabel: z.string(),
  issuedLabel: z.string(),
  validUntilLabel: z.string(),
  idLabel: z.string(),
  claimsHeading: z.string(),
  claimsLoading: z.string(),
  claimsEmpty: z.string(),
  closeLabel: z.string(),
});

export const styleCopyDelegationsSchema = z.strictObject({
  tabLabel: z.string(),
  emptyCountLabel: z.string(),
  countLabel: z.string(),
  refreshLabel: z.string(),
  loadingBody: z.string(),
  emptyBody: z.string(),
  loadFailedError: z.string(),
  refreshFailedError: z.string(),
  cancelFailedError: z.string(),
  notFoundError: z.string(),
  cancelLabel: z.string(),
  noMemoLabel: z.string(),
  periodSummary: z.string(),
  permissionSummary: z.string(),
  swapSummary: z.string(),
  approveSummary: z.string(),
});

export const styleCopyBalancesSchema = z.strictObject({
  tabLabel: z.string(),
  emptyCountLabel: z.string(),
  countLabel: z.string(),
  addLabel: z.string(),
  refreshLabel: z.string(),
  loadingBody: z.string(),
  emptyBody: z.string(),
  loadFailedError: z.string(),
  refreshFailedError: z.string(),
  addFailedError: z.string(),
  invalidAddressError: z.string(),
  assetColumn: z.string(),
  chainColumn: z.string(),
  balanceColumn: z.string(),
  viewLabel: z.string(),
  closeLabel: z.string(),
  addDialogTitle: z.string(),
  addDialogBody: z.string(),
  addressLabel: z.string(),
  addressPlaceholder: z.string(),
  addDialogCancelLabel: z.string(),
  addDialogSubmitLabel: z.string(),
  addConfirmTitle: z.string(),
  addConfirmBody: z.string(),
  addConfirmWarning: z.string(),
  addConfirmRejectLabel: z.string(),
  addConfirmAcceptLabel: z.string(),
  balanceUnavailable: z.string(),
  balanceNonErc20: z.string(),
  receiveLabel: z.string(),
  receiveTitle: z.string(),
  receiveBody: z.string(),
  receiveAddressLabel: z.string(),
  receiveQrAlt: z.string(),
  receiveCopyLabel: z.string(),
  receiveCopiedLabel: z.string(),
  receiveCopyFailedLabel: z.string(),
  receiveCloseLabel: z.string(),
  sendLabel: z.string(),
  bridgeLabel: z.string(),
});

export const styleCopyExportPrivateKeySchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  continueLabel: z.string(),
  cancelLabel: z.string(),
  closeLabel: z.string(),
  revealingBody: z.string(),
  cancelledError: z.string(),
  failedError: z.string(),
});

export const styleCopyImportPrivateKeySchema = z.strictObject({
  title: z.string(),
  body: z.string(),
  continueLabel: z.string(),
  cancelLabel: z.string(),
  closeLabel: z.string(),
  importingBody: z.string(),
  cancelledError: z.string(),
  invalidKeyError: z.string(),
  failedError: z.string(),
});

export const styleCopyAdvancedOptionsSchema = z.strictObject({
  title: z.string(),
  menuLabel: z.string(),
  onboardingLabel: z.string(),
  body: z.string(),
  exportLabel: z.string(),
  importLabel: z.string(),
  changeAccountLabel: z.string(),
  closeLabel: z.string(),
});

export const styleCopyBitcoinSchema = z.strictObject({
  assetName: z.string(),
  assetSymbol: z.string(),
  loadingBody: z.string(),
  loadFailedError: z.string(),
  recipientPlaceholder: z.string(),
  invalidAddressError: z.string(),
  unconfirmedLabel: z.string(),
});

export const styleCopySolanaSchema = z.strictObject({
  assetName: z.string(),
  assetSymbol: z.string(),
  loadingBody: z.string(),
  loadFailedError: z.string(),
  recipientPlaceholder: z.string(),
  invalidAddressError: z.string(),
  /** Receive: wallet pubkey only — senders create token accounts as needed. */
  receiveTokenNote: z.string(),
  addAssetTitle: z.string(),
  addAssetBody: z.string(),
  addAssetRentWarning: z.string(),
  mintAddressLabel: z.string(),
  mintAddressPlaceholder: z.string(),
  invalidMintError: z.string(),
  addAssetCancelLabel: z.string(),
  addAssetSubmitLabel: z.string(),
  addAssetBusyLabel: z.string(),
  addAssetFailedError: z.string(),
  addAssetInsufficientSolError: z.string(),
  sendSplTitle: z.string(),
  createRecipientAtaWarning: z.string(),
  insufficientSolForAtaError: z.string(),
  removeAssetLabel: z.string(),
  closeAtaLabel: z.string(),
  closeAtaBusyLabel: z.string(),
  closeAtaBody: z.string(),
  closeAtaMustEmptyError: z.string(),
  closeAtaFailedError: z.string(),
  stopTrackingLabel: z.string(),
  stopTrackingBody: z.string(),
  /** Native SOL send: fills the amount with balance minus network fee. */
  sendMaxLabel: z.string(),
  /** `{minimum}` = rent-exempt minimum in SOL. */
  sendRecipientRentError: z.string(),
  /** `{minimum}` = rent-exempt minimum in SOL. */
  sendSenderRentError: z.string(),
  sendRequirementsLoadError: z.string(),
  /**
   * SPL send / token-account creation would leave SOL below the rent-exempt
   * minimum. `{minimum}` = minimum in SOL.
   */
  senderRentReserveError: z.string(),
});

export const styleCopyResolvedSchema = z.strictObject({
  productName: z.string(),
  tagline: z.string(),
  logoUrl: z.string(),
  account: styleCopyAccountSchema,
  connect: styleCopyConnectSchema,
  walletSetup: styleCopyWalletSetupSchema,
  passkeyName: styleCopyPasskeyNameSchema,
  personalSign: styleCopyPersonalSignSchema,
  solanaSign: styleCopySolanaSignSchema,
  solanaSignAndSend: styleCopySolanaSignAndSendSchema,
  siwe: styleCopySiweSchema,
  siws: styleCopySiwsSchema,
  typedData: styleCopyTypedDataSchema,
  sendTransaction: styleCopySendTransactionSchema,
  clearSigning: styleCopyClearSigningSchema,
  sendCalls: styleCopySendCallsSchema,
  showCallsStatus: styleCopyShowCallsStatusSchema,
  confirmTransfer: styleCopyConfirmTransferSchema,
  confirmApprove: styleCopyConfirmApproveSchema,
  onramp: styleCopyOnrampSchema,
  transferTokens: styleCopyTransferTokensSchema,
  sendNativeToken: styleCopySendNativeTokenSchema,
  cctpBridge: styleCopyCctpBridgeSchema,
  solanaBridge: styleCopySolanaBridgeSchema,
  grantExecutionPermission: styleCopyGrantExecutionPermissionSchema,
  grantKitScopeTerms: styleCopyGrantKitScopeTermsSchema,
  grantLiFiSwapPermission: styleCopyGrantLiFiSwapPermissionSchema,
  grantLiFiApprovePermission: styleCopyGrantLiFiApprovePermissionSchema,
  cancelDelegation: styleCopyCancelDelegationSchema,
  activateOfflinePermissions: styleCopyActivateOfflinePermissionsSchema,
  relayerSubmit: styleCopyRelayerSubmitSchema,
  paymentFee: styleCopyPaymentFeeSchema,
  passkeyPrompt: styleCopyPasskeyPromptSchema,
  credentialOffer: styleCopyCredentialOfferSchema,
  credentialPresentation: styleCopyCredentialPresentationSchema,
  credentials: styleCopyCredentialsSchema,
  delegations: styleCopyDelegationsSchema,
  balances: styleCopyBalancesSchema,
  exportPrivateKey: styleCopyExportPrivateKeySchema,
  importPrivateKey: styleCopyImportPrivateKeySchema,
  advancedOptions: styleCopyAdvancedOptionsSchema,
  bitcoin: styleCopyBitcoinSchema,
  solana: styleCopySolanaSchema,
});

const passkeyPromptPatchSchema = z.strictObject({
  unlock: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  create: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  sign: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  encrypt: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  decrypt: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  relayerAuth: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  walletUpgrade: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  approveTransaction: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  adjustFee: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  backup: styleCopyPasskeyPromptEntrySchema.partial().optional(),
  exportPrivateKey: styleCopyPasskeyPromptEntrySchema.partial().optional(),
});

/**
 * Wallet-owned risk copy — never host-configurable.
 *
 * These strings warn the user that a host-initiated action is dangerous, and
 * the host is the party asking for that action. Letting the embedder replace
 * them would let a malicious site make a failed simulation, a durable-nonce
 * transaction, an ownership transfer, an uncapped approval, or a private-key
 * export read as safe. They stay in the resolved copy (defaults only) and are
 * omitted from the `configure` patch schema, so a patch that includes them is
 * rejected as `Invalid params`.
 */
export const WALLET_OWNED_COPY_PATHS = [
  "solanaSignAndSend.simulationWarning",
  "solanaSignAndSend.durableNonceWarning",
  "siwe.domainMismatchWarning",
  "siws.domainMismatchWarning",
  "grantKitScopeTerms.ownershipWarning",
  "grantLiFiApprovePermission.warning",
  "cancelDelegation.skipOnchainAcknowledgement",
  "balances.addConfirmWarning",
  "exportPrivateKey.body",
  "exportPrivateKey.revealingBody",
] as const;

export const styleCopyPatchSchema = z.strictObject({
  productName: z.string().optional(),
  tagline: z.string().optional(),
  logoUrl: z.string().optional(),
  account: styleCopyAccountSchema.partial().optional(),
  connect: styleCopyConnectSchema.partial().optional(),
  walletSetup: styleCopyWalletSetupSchema.partial().optional(),
  passkeyName: styleCopyPasskeyNameSchema.partial().optional(),
  personalSign: styleCopyPersonalSignSchema.partial().optional(),
  solanaSign: styleCopySolanaSignSchema.partial().optional(),
  solanaSignAndSend: styleCopySolanaSignAndSendSchema
    .omit({ simulationWarning: true, durableNonceWarning: true })
    .partial()
    .optional(),
  siwe: styleCopySiweSchema
    .omit({ domainMismatchWarning: true })
    .partial()
    .optional(),
  siws: styleCopySiwsSchema
    .omit({ domainMismatchWarning: true })
    .partial()
    .optional(),
  typedData: styleCopyTypedDataSchema.partial().optional(),
  sendTransaction: styleCopySendTransactionSchema.partial().optional(),
  clearSigning: styleCopyClearSigningSchema.partial().optional(),
  sendCalls: styleCopySendCallsSchema.partial().optional(),
  showCallsStatus: styleCopyShowCallsStatusSchema.partial().optional(),
  confirmTransfer: styleCopyConfirmTransferSchema.partial().optional(),
  confirmApprove: styleCopyConfirmApproveSchema.partial().optional(),
  onramp: styleCopyOnrampSchema.partial().optional(),
  transferTokens: styleCopyTransferTokensSchema.partial().optional(),
  sendNativeToken: styleCopySendNativeTokenSchema.partial().optional(),
  cctpBridge: styleCopyCctpBridgeSchema.partial().optional(),
  solanaBridge: styleCopySolanaBridgeSchema.partial().optional(),
  grantExecutionPermission: styleCopyGrantExecutionPermissionSchema
    .partial()
    .optional(),
  grantKitScopeTerms: styleCopyGrantKitScopeTermsSchema
    .omit({ ownershipWarning: true })
    .partial()
    .optional(),
  grantLiFiSwapPermission: styleCopyGrantLiFiSwapPermissionSchema
    .partial()
    .optional(),
  grantLiFiApprovePermission: styleCopyGrantLiFiApprovePermissionSchema
    .omit({ warning: true })
    .partial()
    .optional(),
  cancelDelegation: styleCopyCancelDelegationSchema
    .omit({ skipOnchainAcknowledgement: true })
    .partial()
    .optional(),
  activateOfflinePermissions: styleCopyActivateOfflinePermissionsSchema
    .partial()
    .optional(),
  relayerSubmit: styleCopyRelayerSubmitSchema.partial().optional(),
  paymentFee: styleCopyPaymentFeeSchema.partial().optional(),
  passkeyPrompt: passkeyPromptPatchSchema.optional(),
  credentialOffer: styleCopyCredentialOfferSchema.partial().optional(),
  credentialPresentation: styleCopyCredentialPresentationSchema
    .partial()
    .optional(),
  credentials: styleCopyCredentialsSchema.partial().optional(),
  delegations: styleCopyDelegationsSchema.partial().optional(),
  balances: styleCopyBalancesSchema
    .omit({ addConfirmWarning: true })
    .partial()
    .optional(),
  exportPrivateKey: styleCopyExportPrivateKeySchema
    .omit({ body: true, revealingBody: true })
    .partial()
    .optional(),
  importPrivateKey: styleCopyImportPrivateKeySchema.partial().optional(),
  advancedOptions: styleCopyAdvancedOptionsSchema.partial().optional(),
  bitcoin: styleCopyBitcoinSchema.partial().optional(),
  solana: styleCopySolanaSchema.partial().optional(),
});

export const styleFeaturesPatchSchema = z.strictObject({
  hideCloseBox: z.boolean().optional(),
  disableCredentials: z.boolean().optional(),
  disableDelegations: z.boolean().optional(),
  allowedChains: z
    .array(
      z
        .string()
        .regex(
          /^(0x[0-9a-fA-F]+|Bitcoin|BitcoinTestnet|solana:mainnet|solana:devnet)$/,
        ),
    )
    .optional(),
});

/**
 * Host `configure` RPC params. Every key optional; omitted keys keep the
 * previous / default value. `destinationUrl` of `null` or `""` clears.
 */
export const configureParamsSchema = z.strictObject({
  theme: styleThemeSchema.partial().optional(),
  copy: styleCopyPatchSchema.optional(),
  dark: z.boolean().optional(),
  features: styleFeaturesPatchSchema.optional(),
  destinationUrl: z
    .union([z.url().max(256), z.literal(""), z.null()])
    .optional(),
});

export type IStyleThemeResolved = z.infer<typeof styleThemeSchema>;
export type IStyleThemeOptions = Partial<IStyleThemeResolved>;
export type IStyleCopyAccount = z.infer<typeof styleCopyAccountSchema>;
export type IStyleCopyConnect = z.infer<typeof styleCopyConnectSchema>;
export type IStyleCopyWalletSetup = z.infer<typeof styleCopyWalletSetupSchema>;
export type IStyleCopyPasskeyName = z.infer<typeof styleCopyPasskeyNameSchema>;
export type IStyleCopyPersonalSign = z.infer<
  typeof styleCopyPersonalSignSchema
>;
export type IStyleCopySolanaSign = z.infer<typeof styleCopySolanaSignSchema>;
export type IStyleCopySolanaSignAndSend = z.infer<
  typeof styleCopySolanaSignAndSendSchema
>;
export type IStyleCopySiwe = z.infer<typeof styleCopySiweSchema>;
export type IStyleCopySiws = z.infer<typeof styleCopySiwsSchema>;
export type IStyleCopyTypedData = z.infer<typeof styleCopyTypedDataSchema>;
export type IStyleCopySendTransaction = z.infer<
  typeof styleCopySendTransactionSchema
>;
export type IStyleCopyClearSigning = z.infer<
  typeof styleCopyClearSigningSchema
>;
export type IStyleCopySendCalls = z.infer<typeof styleCopySendCallsSchema>;
export type IStyleCopyShowCallsStatus = z.infer<
  typeof styleCopyShowCallsStatusSchema
>;
export type IStyleCopyConfirmTransfer = z.infer<
  typeof styleCopyConfirmTransferSchema
>;
export type IStyleCopyConfirmApprove = z.infer<
  typeof styleCopyConfirmApproveSchema
>;
export type IStyleCopyOnramp = z.infer<typeof styleCopyOnrampSchema>;
export type IStyleCopyTransferTokens = z.infer<
  typeof styleCopyTransferTokensSchema
>;
export type IStyleCopySendNativeToken = z.infer<
  typeof styleCopySendNativeTokenSchema
>;
export type IStyleCopyCctpBridge = z.infer<typeof styleCopyCctpBridgeSchema>;
export type IStyleCopySolanaBridge = z.infer<
  typeof styleCopySolanaBridgeSchema
>;
export type IStyleCopyGrantExecutionPermission = z.infer<
  typeof styleCopyGrantExecutionPermissionSchema
>;
export type IStyleCopyGrantKitScopeTerms = z.infer<
  typeof styleCopyGrantKitScopeTermsSchema
>;
export type IStyleCopyGrantLiFiSwapPermission = z.infer<
  typeof styleCopyGrantLiFiSwapPermissionSchema
>;
export type IStyleCopyGrantLiFiApprovePermission = z.infer<
  typeof styleCopyGrantLiFiApprovePermissionSchema
>;
export type IStyleCopyCancelDelegation = z.infer<
  typeof styleCopyCancelDelegationSchema
>;
export type IStyleCopyActivateOfflinePermissions = z.infer<
  typeof styleCopyActivateOfflinePermissionsSchema
>;
export type IStyleCopyRelayerSubmit = z.infer<
  typeof styleCopyRelayerSubmitSchema
>;
export type IStyleCopyPaymentFee = z.infer<typeof styleCopyPaymentFeeSchema>;
export type IStyleCopyPasskeyPromptEntry = z.infer<
  typeof styleCopyPasskeyPromptEntrySchema
>;
export type IStyleCopyPasskeyPrompt = z.infer<
  typeof styleCopyPasskeyPromptSchema
>;
export type IStyleCopyCredentialOffer = z.infer<
  typeof styleCopyCredentialOfferSchema
>;
export type IStyleCopyCredentialPresentation = z.infer<
  typeof styleCopyCredentialPresentationSchema
>;
export type IStyleCopyCredentials = z.infer<typeof styleCopyCredentialsSchema>;
export type IStyleCopyDelegations = z.infer<typeof styleCopyDelegationsSchema>;
export type IStyleCopyBalances = z.infer<typeof styleCopyBalancesSchema>;
export type IStyleCopyExportPrivateKey = z.infer<
  typeof styleCopyExportPrivateKeySchema
>;
export type IStyleCopyImportPrivateKey = z.infer<
  typeof styleCopyImportPrivateKeySchema
>;
export type IStyleCopyAdvancedOptions = z.infer<
  typeof styleCopyAdvancedOptionsSchema
>;
export type IStyleCopyBitcoin = z.infer<typeof styleCopyBitcoinSchema>;
export type IStyleCopySolana = z.infer<typeof styleCopySolanaSchema>;
export type IStyleCopyOptions = z.infer<typeof styleCopyPatchSchema>;
export type IResolvedCopy = z.infer<typeof styleCopyResolvedSchema>;
export type IStyleFeaturesOptions = z.infer<typeof styleFeaturesPatchSchema>;
export type IStyleOptions = z.infer<typeof configureParamsSchema>;
export type IConfigureParams = IStyleOptions;
