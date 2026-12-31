/** Flat form state for the host style playground. */
export interface IStyleFormState {
  // Basic
  logoUrl: string;
  productName: string;
  tagline: string;

  // Style (colors + chrome)
  primary: string;
  primaryForeground: string;
  background: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  accent: string;
  accentForeground: string;
  radius: string;
  fontSans: string;
  dark: boolean;
  /**
   * Chain ids to pass as `features.allowedChains` (hex `0x…`, Bitcoin, or Solana CAIP).
   * Empty ⇒ omit (all catalog-enabled chains).
   */
  allowedChainIds: string[];
  /** Pass as `features.hideCloseBox` (Inline hosts). */
  hideCloseBox: boolean;
  /** Pass as `features.disableCredentials`. */
  disableCredentials: boolean;
  /** Pass as `features.disableDelegations`. */
  disableDelegations: boolean;
  /**
   * Status webhook URL for the 1Shot Relayer (`destinationUrl` on configure).
   * Empty ⇒ omit / clear when applying a full features payload.
   * @see https://1shotapi.com/docs/embedded-wallet/webhooks
   */
  destinationUrl: string;

  // Text — Connect
  connectTitle: string;
  connectBody: string;
  connectContinue: string;
  connectReject: string;

  // Text — Wallet setup
  setupTitle: string;
  setupBody: string;
  setupCreate: string;
  setupLogin: string;
  setupCancel: string;
  setupPasskeyTimeoutError: string;
  setupPasskeyFailedError: string;

  // Text — Account shell (network + address chips)
  selectNetworkTitle: string;
  selectNetworkCancelLabel: string;
  copyAddressLabel: string;
  addressCopiedLabel: string;
  addressCopyFailedLabel: string;

  // Text — Passkey name
  passkeyTitle: string;
  passkeyBody: string;
  passkeyContinue: string;
  passkeyCancel: string;
  passkeyTermsPrefix: string;
  passkeyTermsOfServiceLabel: string;
  passkeyTermsJoiner: string;
  passkeyPrivacyLabel: string;
  passkeyTermsError: string;

  // Text — Personal sign
  signTitle: string;
  signBody: string;
  signNetworkLabel: string;
  signAccountLabel: string;
  signMessageLabel: string;
  signLabel: string;
  signReject: string;
  signSigningHint: string;

  // Text — Typed data (EIP-712)
  typedTitle: string;
  typedBody: string;
  typedNetworkLabel: string;
  typedRequestFromLabel: string;
  typedAccountLabel: string;
  typedInteractingWithLabel: string;
  typedPrimaryTypeLabel: string;
  typedMessageSectionLabel: string;
  typedSignLabel: string;
  typedReject: string;
  typedSigningHint: string;

  // Text — SIWE (EIP-4361)
  siweTitle: string;
  siweBody: string;
  siweNetworkLabel: string;
  siweSigningInWithLabel: string;
  siweMessageLabel: string;
  siweUriLabel: string;
  siweVersionLabel: string;
  siweNonceLabel: string;
  siweIssuedAtLabel: string;
  siweExpirationTimeLabel: string;
  siweNotBeforeLabel: string;
  siweResourcesLabel: string;
  siweRejectLabel: string;
  siweSignLabel: string;
  siweSigningHint: string;

  // Text — Solana sign message
  solanaSignTitle: string;
  solanaSignBody: string;
  solanaSignNetworkLabel: string;
  solanaSignAccountLabel: string;
  solanaSignMessageLabel: string;
  solanaSignLabel: string;
  solanaSignReject: string;
  solanaSignSigningHint: string;

  // Text — Solana sign / sign-and-send transaction
  solanaTxTitleSign: string;
  solanaTxTitleSignAndSend: string;
  solanaTxBodySign: string;
  solanaTxBodySignAndSend: string;
  solanaTxNetworkLabel: string;
  solanaTxAccountLabel: string;
  solanaTxFeePayerLabel: string;
  solanaTxInstructionsLabel: string;
  solanaTxRejectLabel: string;
  solanaTxSignLabel: string;
  solanaTxSignAndSendLabel: string;
  solanaTxSigningHint: string;
  solanaTxSubmittingHint: string;
  solanaTxRelayerFeePayerLabel: string;
  solanaTxRelayerFeeInstruction: string;

  // Text — SIWS
  siwsTitle: string;
  siwsBody: string;
  siwsNetworkLabel: string;
  siwsSigningInWithLabel: string;
  siwsMessageLabel: string;
  siwsUriLabel: string;
  siwsVersionLabel: string;
  siwsNonceLabel: string;
  siwsIssuedAtLabel: string;
  siwsExpirationTimeLabel: string;
  siwsNotBeforeLabel: string;
  siwsResourcesLabel: string;
  siwsRejectLabel: string;
  siwsSignLabel: string;
  siwsSigningHint: string;

  // Text — Send transaction
  txTitle: string;
  txSignLabel: string;
  txReject: string;

  // Text — Send calls (EIP-5792)
  callsTitle: string;
  callsBody: string;
  callsCallLabel: string;
  callsReject: string;
  callsSign: string;
  callsStatusTitle: string;
  callsStatusClose: string;
  callsStatusPending: string;
  callsStatusConfirmed: string;
  callsStatusFailed: string;
  callsStatusReverted: string;
  callsStatusCallLabel: string;

  // Text — Clear signing (ERC-7730)
  clearMoreDetailsLabel: string;
  clearRawTransactionLabel: string;
  clearRawMessageLabel: string;
  clearNativeValueLabel: string;
  clearProvenanceText: string;

  // Text — Credential offer
  credOfferTitle: string;
  credOfferBody: string;
  credOfferAccept: string;
  credOfferReject: string;

  // Text — Credential presentation
  credPresentTitle: string;
  credPresentBody: string;
  credPresentShare: string;
  credPresentReject: string;

  // Text — Credentials tab
  credTabLabel: string;
  credEmptyCount: string;
  credCountLabel: string;
  credEmptyBody: string;
  credRefresh: string;
  credView: string;
  credDetailDescription: string;
  credClaimsHeading: string;
  credClose: string;

  // Text — Delegations tab
  delTabLabel: string;
  delEmptyCount: string;
  delCountLabel: string;
  delEmptyBody: string;
  delRefresh: string;
  delCancel: string;
  delNoMemo: string;

  // Text — Balances / Receive
  balTabLabel: string;
  balRefresh: string;
  receiveLabel: string;
  receiveTitle: string;
  receiveBody: string;
  receiveAddressLabel: string;
  receiveQrAlt: string;
  receiveCopyLabel: string;
  receiveCopiedLabel: string;
  receiveCopyFailedLabel: string;
  receiveCloseLabel: string;
  sendLabel: string;
  bridgeLabel: string;
  cctpBridgeTitle: string;
  cctpBridgeBody: string;
  cctpBridgeConfirmTitle: string;
  cctpBridgeConfirmBody: string;
  cctpBridgeGetQuote: string;
  cctpBridgeConfirm: string;
  cctpBridgeCancel: string;
  cctpBridgeBack: string;
  cctpBridgeSentTitle: string;
  paymentFeeTitle: string;
  paymentFeeNativeTitle: string;
  paymentFeeEstimatedFeeLabel: string;
  paymentFeeFinalFeeLabel: string;
  paymentFeePayWithLabel: string;
  paymentFeeSelectTokenPlaceholder: string;
  paymentFeePaidOnNotice: string;
  paymentFeeTokenChainLabel: string;
  paymentFeePayWithSummary: string;
  paymentFeeQuoteFailedError: string;
  paymentFeeQuoteUpdatingLabel: string;
  paymentFeeQuoteValidLabel: string;
  paymentFeeInsufficientTokenError: string;
  paymentFeeAmountPlusFeeError: string;
  paymentFeeBlockedFormatNotice: string;
  paymentFeeBlockedDurableNonceNotice: string;
  paymentFeeBlockedTooLargeNotice: string;
  solanaBridgeTitle: string;
  solanaBridgeBody: string;
  solanaBridgeConfirmTitle: string;
  solanaBridgeConfirmBody: string;
  solanaBridgeAmountLabel: string;
  solanaBridgeAmountPlaceholder: string;
  solanaBridgeSourceChainLabel: string;
  solanaBridgeDestinationLabel: string;
  solanaBridgeDestinationPlaceholder: string;
  solanaBridgeSpeedLabel: string;
  solanaBridgeSpeedFastLabel: string;
  solanaBridgeSpeedSlowLabel: string;
  solanaBridgeRecipientLabel: string;
  solanaBridgeRecipientHint: string;
  solanaBridgeEvmRecipientPlaceholder: string;
  solanaBridgeInvalidEvmRecipientError: string;
  solanaBridgeGetQuoteLabel: string;
  solanaBridgeConfirmLabel: string;
  solanaBridgeCancelLabel: string;
  solanaBridgeBackLabel: string;
  solanaBridgeRetryLabel: string;
  solanaBridgeTransferAmountLabel: string;
  solanaBridgeForwardFeeLabel: string;
  solanaBridgeProtocolFeeLabel: string;
  solanaBridgeTotalBurnLabel: string;
  solanaBridgeNetReceivedLabel: string;
  solanaBridgeSolNetworkFeeHint: string;
  solanaBridgeRelayerRentHint: string;
  solanaBridgeQuotingLabel: string;
  solanaBridgeSubmittingLabel: string;
  solanaBridgePollingLabel: string;
  solanaBridgeSourceHashLabel: string;
  solanaBridgeDestHashLabel: string;
  solanaBridgeSuccessTitle: string;
  solanaBridgeSuccessBody: string;
  solanaBridgeQuoteFailedError: string;
  solanaBridgeSubmitFailedError: string;
  solanaBridgeTimeoutError: string;
  solanaBridgeInsufficientBalanceError: string;
  solanaBridgeInvalidAmountError: string;
  solanaBridgeNoDestinationError: string;
  solanaBridgeViewOnExplorerLabel: string;
  solanaBridgeDoneLabel: string;
  relayerSubmitFinalFeeNotice: string;
  relayerSubmitSigningMessage: string;
  relayerSubmitSubmittedMessage: string;
  relayerSubmitWaitingMessage: string;
  passkeyNameFieldLabel: string;
  passkeyNamePlaceholder: string;
  passkeyNameEmptyError: string;
  passkeyNameTermsOfServiceUrl: string;
  passkeyNamePrivacyPolicyUrl: string;
  sendTransactionAccountLabel: string;
  sendTransactionContractLabel: string;
  sendTransactionContractCreationLabel: string;
  sendTransactionValueLabel: string;
  sendTransactionDataLabel: string;
  sendTransactionChainLabel: string;
  confirmTransferAmountLabel: string;
  confirmTransferTokenLabel: string;
  confirmTransferReceiverLabel: string;
  confirmTransferChainLabel: string;
  transferTokensBody: string;
  transferTokensAmountLabel: string;
  transferTokensAmountPlaceholder: string;
  transferTokensRecipientLabel: string;
  transferTokensRecipientPlaceholder: string;
  transferTokensScanQrLabel: string;
  transferTokensInvalidAmountError: string;
  transferTokensInsufficientBalanceError: string;
  transferTokensInvalidAddressError: string;
  transferTokensSendFailedError: string;
  transferTokensSentBody: string;
  transferTokensHashLabel: string;
  transferTokensCopyHashLabel: string;
  transferTokensHashCopiedLabel: string;
  transferTokensHashCopyFailedLabel: string;
  sendNativeTokenBody: string;
  sendNativeTokenAmountLabel: string;
  sendNativeTokenAmountPlaceholder: string;
  sendNativeTokenRecipientLabel: string;
  sendNativeTokenRecipientPlaceholder: string;
  sendNativeTokenScanQrLabel: string;
  sendNativeTokenFeeEstimatingLabel: string;
  sendNativeTokenFeeEstimateFailedError: string;
  sendNativeTokenYouSendLabel: string;
  sendNativeTokenTheyReceiveLabel: string;
  sendNativeTokenInvalidAmountError: string;
  sendNativeTokenInsufficientBalanceError: string;
  sendNativeTokenInvalidAddressError: string;
  sendNativeTokenSendFailedError: string;
  cctpBridgeAmountLabel: string;
  cctpBridgeAmountPlaceholder: string;
  cctpBridgeSourceChainLabel: string;
  cctpBridgeDestinationLabel: string;
  cctpBridgeDestinationPlaceholder: string;
  cctpBridgeSpeedLabel: string;
  cctpBridgeSpeedFastLabel: string;
  cctpBridgeSpeedSlowLabel: string;
  cctpBridgeRecipientLabel: string;
  cctpBridgeRecipientHint: string;
  cctpBridgeSolanaRecipientPlaceholder: string;
  cctpBridgeSolanaRecipientHint: string;
  cctpBridgeInvalidSolanaRecipientError: string;
  cctpBridgeRetryLabel: string;
  cctpBridgeTransferAmountLabel: string;
  cctpBridgeForwardFeeLabel: string;
  cctpBridgeProtocolFeeLabel: string;
  cctpBridgeCctpFeeLabel: string;
  cctpBridgeRelayerFeeLabel: string;
  cctpBridgeTotalBurnLabel: string;
  cctpBridgeNetReceivedLabel: string;
  cctpBridgeQuotingLabel: string;
  cctpBridgeSubmittingLabel: string;
  cctpBridgePollingLabel: string;
  cctpBridgeSourceHashLabel: string;
  cctpBridgeDestHashLabel: string;
  cctpBridgeSuccessBody: string;
  cctpBridgeQuoteFailedError: string;
  cctpBridgeSubmitFailedError: string;
  cctpBridgeTimeoutError: string;
  cctpBridgeInsufficientBalanceError: string;
  cctpBridgeInvalidAmountError: string;
  cctpBridgeNoDestinationError: string;
  cctpBridgeViewOnExplorerLabel: string;
  cctpBridgeDoneLabel: string;
  grantExecutionPermissionBody: string;
  grantExecutionPermissionHostLabel: string;
  grantExecutionPermissionToLabel: string;
  grantExecutionPermissionChainLabel: string;
  grantExecutionPermissionPermissionTypeLabel: string;
  grantExecutionPermissionTokenLabel: string;
  grantExecutionPermissionPeriodAmountLabel: string;
  grantExecutionPermissionPeriodAmountPlaceholder: string;
  grantExecutionPermissionPeriodDurationLabel: string;
  grantExecutionPermissionPeriodDurationPlaceholder: string;
  grantExecutionPermissionPeriodDurationHint: string;
  grantExecutionPermissionStartLabel: string;
  grantExecutionPermissionEndLabel: string;
  grantExecutionPermissionMemoLabel: string;
  grantExecutionPermissionMemoPlaceholder: string;
  grantExecutionPermissionInvalidAmountError: string;
  grantExecutionPermissionInvalidDurationError: string;
  grantExecutionPermissionNextLabel: string;
  grantExecutionPermissionAppendedCaveatKindLabel: string;
  grantKitScopeTermsErc20TransferKindLabel: string;
  grantKitScopeTermsErc20StreamingKindLabel: string;
  grantKitScopeTermsNativeTransferKindLabel: string;
  grantKitScopeTermsNativeStreamingKindLabel: string;
  grantKitScopeTermsNativePeriodTransferKindLabel: string;
  grantKitScopeTermsErc721TransferKindLabel: string;
  grantKitScopeTermsOwnershipTransferKindLabel: string;
  grantKitScopeTermsFunctionCallKindLabel: string;
  grantKitScopeTermsTokenLabel: string;
  grantKitScopeTermsMaxAmountLabel: string;
  grantKitScopeTermsStreamDurationLabel: string;
  grantKitScopeTermsAmountPerPeriodLabel: string;
  grantKitScopeTermsResetPeriodLabel: string;
  grantKitScopeTermsStartsLabel: string;
  grantKitScopeTermsNftContractLabel: string;
  grantKitScopeTermsTokenIdLabel: string;
  grantKitScopeTermsContractLabel: string;
  grantKitScopeTermsNewOwnerLabel: string;
  grantKitScopeTermsNewOwnerAnyLabel: string;
  grantKitScopeTermsAllowedContractsLabel: string;
  grantKitScopeTermsAllowedFunctionsLabel: string;
  grantKitScopeTermsMaxValueLabel: string;
  grantKitScopeTermsPinnedParametersLabel: string;
  grantLiFiSwapPermissionTitle: string;
  grantLiFiSwapPermissionBody: string;
  grantLiFiSwapPermissionQuoteNote: string;
  grantLiFiSwapPermissionPermissionKindLabel: string;
  grantLiFiSwapPermissionAmountLabel: string;
  grantLiFiSwapPermissionTransferWindowLabel: string;
  grantLiFiSwapPermissionEndLabel: string;
  grantLiFiSwapPermissionViewOnExplorerLabel: string;
  grantLiFiSwapPermissionHostLabel: string;
  grantLiFiSwapPermissionToLabel: string;
  grantLiFiSwapPermissionChainLabel: string;
  grantLiFiSwapPermissionPermissionTypeLabel: string;
  grantLiFiSwapPermissionTokenLabel: string;
  grantLiFiSwapPermissionPeriodAmountLabel: string;
  grantLiFiSwapPermissionPeriodAmountPlaceholder: string;
  grantLiFiSwapPermissionPeriodDurationLabel: string;
  grantLiFiSwapPermissionPeriodDurationPlaceholder: string;
  grantLiFiSwapPermissionPeriodDurationHint: string;
  grantLiFiSwapPermissionStartLabel: string;
  grantLiFiSwapPermissionSlippageLabel: string;
  grantLiFiSwapPermissionSlippageHint: string;
  grantLiFiSwapPermissionLifiDiamondLabel: string;
  grantLiFiSwapPermissionQuoteSignerLabel: string;
  grantLiFiSwapPermissionOutputAssetLabel: string;
  grantLiFiSwapPermissionOutputRecipientLabel: string;
  grantLiFiSwapPermissionDestinationChainLabel: string;
  grantLiFiSwapPermissionMemoLabel: string;
  grantLiFiSwapPermissionMemoPlaceholder: string;
  grantLiFiSwapPermissionInvalidAmountError: string;
  grantLiFiSwapPermissionInvalidDurationError: string;
  grantLiFiSwapPermissionInvalidSlippageError: string;
  grantLiFiSwapPermissionRejectLabel: string;
  grantLiFiSwapPermissionNextLabel: string;
  grantLiFiSwapPermissionGrantLabel: string;
  grantLiFiApprovePermissionTitle: string;
  grantLiFiApprovePermissionBody: string;
  grantLiFiApprovePermissionPermissionKindLabel: string;
  grantLiFiApprovePermissionViewOnExplorerLabel: string;
  grantLiFiApprovePermissionHostLabel: string;
  grantLiFiApprovePermissionToLabel: string;
  grantLiFiApprovePermissionChainLabel: string;
  grantLiFiApprovePermissionPermissionTypeLabel: string;
  grantLiFiApprovePermissionTokenLabel: string;
  grantLiFiApprovePermissionSpenderLabel: string;
  grantLiFiApprovePermissionMemoLabel: string;
  grantLiFiApprovePermissionMemoPlaceholder: string;
  grantLiFiApprovePermissionRejectLabel: string;
  grantLiFiApprovePermissionNextLabel: string;
  grantLiFiApprovePermissionGrantLabel: string;
  cancelDelegationBody: string;
  cancelDelegationHostLabel: string;
  cancelDelegationChainLabel: string;
  cancelDelegationSigningMessage: string;
  cancelDelegationWaitingMessage: string;
  passkeyPromptUnlockBody: string;
  passkeyPromptCreateBody: string;
  passkeyPromptSignBody: string;
  passkeyPromptEncryptBody: string;
  passkeyPromptDecryptBody: string;
  passkeyPromptRelayerAuthBody: string;
  passkeyPromptWalletUpgradeTitle: string;
  passkeyPromptWalletUpgradeBody: string;
  passkeyPromptApproveTransactionTitle: string;
  passkeyPromptApproveTransactionBody: string;
  passkeyPromptAdjustFeeTitle: string;
  passkeyPromptAdjustFeeBody: string;
  passkeyPromptBackupBody: string;
  passkeyPromptExportPrivateKeyBody: string;
  credentialOfferOfferedHeading: string;
  credentialOfferPasskeyNote: string;
  credentialPresentationCredentialDetail: string;
  credentialPresentationClaimsHeading: string;
  credentialPresentationPasskeyNote: string;
  credentialsLoadingBody: string;
  credentialsLoadFailedError: string;
  credentialsRefreshFailedError: string;
  credentialsNotFoundError: string;
  credentialsOpenFailedError: string;
  credentialsTypeColumn: string;
  credentialsIssuerColumn: string;
  credentialsIssuedColumn: string;
  credentialsDetailFallbackTitle: string;
  credentialsIssuerLabel: string;
  credentialsFormatLabel: string;
  credentialsIssuedLabel: string;
  credentialsValidUntilLabel: string;
  credentialsIdLabel: string;
  credentialsClaimsLoading: string;
  credentialsClaimsEmpty: string;
  delegationsLoadingBody: string;
  delegationsLoadFailedError: string;
  delegationsRefreshFailedError: string;
  delegationsCancelFailedError: string;
  delegationsNotFoundError: string;
  delegationsPeriodSummary: string;
  delegationsPermissionSummary: string;
  delegationsSwapSummary: string;
  delegationsApproveSummary: string;
  balancesEmptyCountLabel: string;
  balancesCountLabel: string;
  balancesAddLabel: string;
  balancesLoadingBody: string;
  balancesEmptyBody: string;
  balancesLoadFailedError: string;
  balancesRefreshFailedError: string;
  balancesAddFailedError: string;
  balancesInvalidAddressError: string;
  balancesAssetColumn: string;
  balancesChainColumn: string;
  balancesBalanceColumn: string;
  balancesViewLabel: string;
  balancesCloseLabel: string;
  balancesAddDialogTitle: string;
  balancesAddDialogBody: string;
  balancesAddressLabel: string;
  balancesAddressPlaceholder: string;
  balancesAddDialogCancelLabel: string;
  balancesAddDialogSubmitLabel: string;
  balancesAddConfirmTitle: string;
  balancesAddConfirmBody: string;
  balancesAddConfirmRejectLabel: string;
  balancesAddConfirmAcceptLabel: string;
  balancesBalanceUnavailable: string;
  balancesBalanceNonErc20: string;
  exportPrivateKeyCloseLabel: string;
  exportPrivateKeyCancelledError: string;
  exportPrivateKeyFailedError: string;
  importPrivateKeyCloseLabel: string;
  importPrivateKeyImportingBody: string;
  importPrivateKeyCancelledError: string;
  importPrivateKeyInvalidKeyError: string;
  importPrivateKeyFailedError: string;
  advancedOptionsOnboardingLabel: string;
  advancedOptionsExportLabel: string;
  advancedOptionsImportLabel: string;
  advancedOptionsCloseLabel: string;

  // Text — Confirm transfer (host ERC-20)
  confirmTransferTitle: string;
  confirmTransferBody: string;
  confirmTransferConfirm: string;
  confirmTransferReject: string;
  confirmTransferIntentLabel: string;
  confirmApproveTitle: string;
  confirmApproveBody: string;
  confirmApproveSpenderLabel: string;
  confirmApproveIntentLabel: string;

  // Text — Circle onramp (Buy)
  onrampTitle: string;
  onrampBody: string;
  onrampDestinationLabel: string;
  onrampCloseLabel: string;
  onrampOpenLabel: string;
  onrampReopenLabel: string;
  onrampLoadingLabel: string;
  onrampPreparingLabel: string;
  onrampPopupReadyBody: string;
  onrampPopupOpenedBody: string;

  // Text — Transfer tokens (in-wallet send)
  transferTokensTitle: string;
  transferTokensSend: string;
  transferTokensCancel: string;
  transferTokensSentTitle: string;
  transferTokensViewExplorer: string;
  transferTokensDone: string;

  // Text — Native token send
  sendNativeTokenTitle: string;
  sendNativeTokenSend: string;
  sendNativeTokenCancel: string;
  sendNativeTokenMax: string;
  sendNativeTokenFee: string;

  // Text — EIP-7715 grant / cancel
  grantPermissionTitle: string;
  grantPermissionKindLabel: string;
  grantPermissionAmountLabel: string;
  grantPermissionTransferWindowLabel: string;
  grantPermissionJustificationLabel: string;
  grantPermissionViewOnExplorerLabel: string;
  grantPermissionAdvancedLabel: string;
  grantPermissionGrant: string;
  grantPermissionReject: string;
  cancelDelegationTitle: string;
  cancelDelegationConfirm: string;
  cancelDelegationReject: string;
  cancelDelegationSkipOnchainLabel: string;
  cancelDelegationInsufficientBalanceError: string;
  activateOfflinePermissionsTitle: string;
  activateOfflinePermissionsBody: string;
  activateOfflinePermissionsChainsLabel: string;
  activateOfflinePermissionsPayFromLabel: string;
  activateOfflinePermissionsFeeLabel: string;
  activateOfflinePermissionsInsufficientBalanceError: string;
  activateOfflinePermissionsNoUsdcError: string;
  activateOfflinePermissionsConfirm: string;
  activateOfflinePermissionsReject: string;

  // Text — Passkey ceremony overlays
  passkeyPromptUnlockTitle: string;
  passkeyPromptCreateTitle: string;
  passkeyPromptSignTitle: string;
  passkeyPromptEncryptTitle: string;
  passkeyPromptDecryptTitle: string;
  passkeyPromptRelayerTitle: string;
  passkeyPromptBackupTitle: string;
  passkeyPromptExportPrivateKeyTitle: string;

  // Text — Export private key
  exportPrivateKeyTitle: string;
  exportPrivateKeyContinue: string;
  exportPrivateKeyCancel: string;

  // Text — Import private key
  importPrivateKeyTitle: string;
  importPrivateKeyBody: string;
  importPrivateKeyContinue: string;
  importPrivateKeyCancel: string;

  // Text — Advanced options
  advancedOptionsTitle: string;
  advancedOptionsMenuLabel: string;
  advancedOptionsBody: string;
  advancedOptionsChangeAccountLabel: string;

  // Text — Bitcoin
  bitcoinAssetName: string;
  bitcoinAssetSymbol: string;
  bitcoinLoadingBody: string;
  bitcoinLoadFailedError: string;
  bitcoinRecipientPlaceholder: string;
  bitcoinInvalidAddressError: string;
  bitcoinUnconfirmedLabel: string;

  // Text — Solana
  solanaAssetName: string;
  solanaAssetSymbol: string;
  solanaLoadingBody: string;
  solanaLoadFailedError: string;
  solanaRecipientPlaceholder: string;
  solanaInvalidAddressError: string;
  solanaReceiveTokenNote: string;
  solanaAddAssetTitle: string;
  solanaAddAssetBody: string;
  solanaAddAssetRentWarning: string;
  solanaMintAddressLabel: string;
  solanaMintAddressPlaceholder: string;
  solanaInvalidMintError: string;
  solanaAddAssetCancelLabel: string;
  solanaAddAssetSubmitLabel: string;
  solanaAddAssetBusyLabel: string;
  solanaAddAssetFailedError: string;
  solanaAddAssetInsufficientSolError: string;
  solanaSendSplTitle: string;
  solanaCreateRecipientAtaWarning: string;
  solanaInsufficientSolForAtaError: string;
  solanaRemoveAssetLabel: string;
  solanaCloseAtaLabel: string;
  solanaCloseAtaBusyLabel: string;
  solanaCloseAtaBody: string;
  solanaCloseAtaMustEmptyError: string;
  solanaCloseAtaFailedError: string;
  solanaStopTrackingLabel: string;
  solanaStopTrackingBody: string;
  solanaSendMaxLabel: string;
  solanaSendRecipientRentError: string;
  solanaSendSenderRentError: string;
  solanaSendRequirementsLoadError: string;
  solanaSenderRentReserveError: string;
}

/** Catalog options for the Allowed chains configurator (matches HardcodedChainRepository). */
export const CATALOG_CHAIN_OPTIONS: ReadonlyArray<{
  chainId: string;
  label: string;
}> = [
  { chainId: "Bitcoin", label: "Bitcoin" },
  { chainId: "BitcoinTestnet", label: "Bitcoin Testnet" },
  { chainId: "solana:mainnet", label: "Solana" },
  { chainId: "solana:devnet", label: "Solana Devnet" },
  { chainId: "0x13b2", label: "Arc" },
  { chainId: "0x4cef52", label: "Arc Testnet" },
  { chainId: "0xaa36a7", label: "Sepolia" },
  { chainId: "0x14a34", label: "Base Sepolia" },
  { chainId: "0x1", label: "Ethereum" },
  { chainId: "0xe708", label: "Linea" },
  { chainId: "0xa4b1", label: "Arbitrum" },
  { chainId: "0xa", label: "Optimism" },
  { chainId: "0x38", label: "BSC" },
  { chainId: "0x2105", label: "Base" },
  { chainId: "0x89", label: "Polygon" },
  { chainId: "0x92", label: "Sonic" },
  { chainId: "0x82", label: "Unichain" },
  { chainId: "0x8f", label: "Monad" },
  { chainId: "0xa4ec", label: "Celo" },
  { chainId: "0x1237", label: "Robinhood" },
];

export const ACME_PRESET: IStyleFormState = {
  logoUrl: "",
  productName: "Acme Wallet",
  tagline: "Powered by 1Shot",
  primary: "#3b6ef5",
  primaryForeground: "#ffffff",
  background: "#ffffff",
  foreground: "#171717",
  muted: "#f5f5f5",
  mutedForeground: "#737373",
  border: "#e5e5e5",
  accent: "#eff6ff",
  accentForeground: "#1e3a8a",
  radius: "0.625rem",
  fontSans: "",
  dark: false,
  allowedChainIds: [],
  hideCloseBox: false,
  disableCredentials: false,
  disableDelegations: false,
  destinationUrl: "",
  connectTitle: "Connect to Acme",
  connectBody: "Acme is requesting your wallet address.",
  connectContinue: "Allow",
  connectReject: "Reject",
  setupTitle: "Welcome to Acme",
  setupBody: "Create or restore your Acme passkey wallet.",
  setupCreate: "Get started",
  setupLogin: "Log in",
  setupCancel: "Cancel",
  setupPasskeyTimeoutError: "Passkey confirmation timed out. Please try again.",
  setupPasskeyFailedError:
    "Could not complete passkey authentication. Please try again.",
  selectNetworkTitle: "Select network",
  selectNetworkCancelLabel: "Cancel",
  copyAddressLabel: "Copy address",
  addressCopiedLabel: "Address copied",
  addressCopyFailedLabel: "Copy failed",
  passkeyTitle: "Name this passkey",
  passkeyBody: "Choose a name for this wallet passkey.",
  passkeyContinue: "Save name",
  passkeyCancel: "Cancel",
  passkeyTermsPrefix: "I agree to the",
  passkeyTermsOfServiceLabel: "Terms of Service",
  passkeyTermsJoiner: "and",
  passkeyPrivacyLabel: "Privacy Policy",
  passkeyTermsError:
    "Accept the Terms of Service and Privacy Policy to continue.",
  signTitle: "Approve signature",
  signBody:
    "{domain} is requesting a signature from your Ethereum account. This will not spend tokens or change on-chain balances.",
  signNetworkLabel: "Network",
  signAccountLabel: "Account",
  signMessageLabel: "Message",
  signLabel: "Sign",
  signReject: "Reject",
  signSigningHint: "Confirm in the signing panel…",
  typedTitle: "Signature request",
  typedBody: "Review request details before you confirm.",
  typedNetworkLabel: "Network",
  typedRequestFromLabel: "Request from",
  typedAccountLabel: "Account",
  typedInteractingWithLabel: "Interacting with",
  typedPrimaryTypeLabel: "Primary type",
  typedMessageSectionLabel: "Message",
  typedSignLabel: "Sign",
  typedReject: "Reject",
  typedSigningHint: "Confirm in the signing panel…",
  siweTitle: "Sign-in request",
  siweBody:
    "{domain} is requesting to sign in with your Ethereum account. This will not spend tokens or change on-chain balances.",
  siweNetworkLabel: "Network",
  siweSigningInWithLabel: "Signing in with",
  siweMessageLabel: "Message",
  siweUriLabel: "URI",
  siweVersionLabel: "Version",
  siweNonceLabel: "Nonce",
  siweIssuedAtLabel: "Issued at",
  siweExpirationTimeLabel: "Expiration time",
  siweNotBeforeLabel: "Not before",
  siweResourcesLabel: "Resources",
  siweRejectLabel: "Cancel",
  siweSignLabel: "Sign in",
  siweSigningHint: "Confirm in the signing panel…",
  solanaSignTitle: "Sign message",
  solanaSignBody:
    "{domain} is requesting a signature from your Solana account. This will not spend tokens or change on-chain balances.",
  solanaSignNetworkLabel: "Network",
  solanaSignAccountLabel: "Account",
  solanaSignMessageLabel: "Message",
  solanaSignLabel: "Sign",
  solanaSignReject: "Reject",
  solanaSignSigningHint: "Confirm in the signing panel…",
  solanaTxTitleSign: "Sign transaction",
  solanaTxTitleSignAndSend: "Confirm transaction",
  solanaTxBodySign:
    "{domain} is requesting a signature on a Solana transaction. Signing does not submit it to the network.",
  solanaTxBodySignAndSend:
    "{domain} is requesting to sign and submit a Solana transaction.",
  solanaTxNetworkLabel: "Network",
  solanaTxAccountLabel: "Account",
  solanaTxFeePayerLabel: "Fee payer",
  solanaTxInstructionsLabel: "Instructions",
  solanaTxRejectLabel: "Reject",
  solanaTxSignLabel: "Sign",
  solanaTxSignAndSendLabel: "Confirm",
  solanaTxSigningHint: "Confirm in the signing panel…",
  solanaTxSubmittingHint: "Submitting to the network…",
  solanaTxRelayerFeePayerLabel: "Fee payer (1Shot Relayer)",
  solanaTxRelayerFeeInstruction:
    "Pay network fee: {fee} {symbol} → 1Shot Relayer (added by your wallet)",
  siwsTitle: "Sign-in request",
  siwsBody:
    "{domain} is requesting to sign in with your Solana account. This will not spend tokens or change on-chain balances.",
  siwsNetworkLabel: "Network",
  siwsSigningInWithLabel: "Signing in with",
  siwsMessageLabel: "Message",
  siwsUriLabel: "URI",
  siwsVersionLabel: "Version",
  siwsNonceLabel: "Nonce",
  siwsIssuedAtLabel: "Issued at",
  siwsExpirationTimeLabel: "Expiration time",
  siwsNotBeforeLabel: "Not before",
  siwsResourcesLabel: "Resources",
  siwsRejectLabel: "Cancel",
  siwsSignLabel: "Sign in",
  siwsSigningHint: "Confirm in the signing panel…",
  txTitle: "Approve transaction",
  txSignLabel: "Sign",
  txReject: "Reject",
  callsTitle: "Approve calls",
  callsBody:
    "{domain} wants to send these calls together. One confirmation covers the whole batch.",
  callsCallLabel: "Call {index}",
  callsReject: "Reject",
  callsSign: "Confirm",
  callsStatusTitle: "Call status",
  callsStatusClose: "Close",
  callsStatusPending: "Pending",
  callsStatusConfirmed: "Confirmed",
  callsStatusFailed: "Failed",
  callsStatusReverted: "Reverted",
  callsStatusCallLabel: "Call {index}",
  clearMoreDetailsLabel: "More details",
  clearRawTransactionLabel: "Raw transaction",
  clearRawMessageLabel: "Raw message",
  clearNativeValueLabel: "Also sends",
  clearProvenanceText: "Described by the ERC-7730 clear-signing registry",
  credOfferTitle: "Accept this credential?",
  credOfferBody: "Review the offer before accepting.",
  credOfferAccept: "Accept",
  credOfferReject: "Reject",
  credPresentTitle: "Share this credential?",
  credPresentBody: "A verifier is requesting a presentation.",
  credPresentShare: "Share",
  credPresentReject: "Reject",
  credTabLabel: "Credentials",
  credEmptyCount: "No credentials stored yet.",
  credCountLabel: "{count} credential(s)",
  credEmptyBody:
    "Accept an offer or refresh from the relayer to sync credentials.",
  credRefresh: "Refresh",
  credView: "View",
  credDetailDescription: "Full credential details and claims.",
  credClaimsHeading: "Claims",
  credClose: "Close",
  delTabLabel: "Delegations",
  delEmptyCount: "No spending permissions yet.",
  delCountLabel: "{count} permission(s)",
  delEmptyBody:
    "Permissions granted to apps appear here. Refresh to sync from the vault.",
  delRefresh: "Refresh",
  delCancel: "Cancel",
  delNoMemo: "No memo",
  balTabLabel: "Balances",
  balRefresh: "Refresh",
  receiveLabel: "Receive",
  receiveTitle: "Receive",
  receiveBody: "Scan this QR code or copy your {chainLabel} address.",
  receiveAddressLabel: "Address",
  receiveQrAlt: "{chainLabel} wallet address",
  receiveCopyLabel: "Copy address",
  receiveCopiedLabel: "Address copied",
  receiveCopyFailedLabel: "Copy failed",
  receiveCloseLabel: "Close",
  sendLabel: "Send",
  bridgeLabel: "Bridge",
  cctpBridgeTitle: "Bridge USDC",
  cctpBridgeBody:
    "Send USDC to another network. Circle mints on the destination — you never pay native gas.",
  cctpBridgeConfirmTitle: "Confirm bridge",
  cctpBridgeConfirmBody:
    "Review the quote, then confirm to burn USDC on the source network.",
  cctpBridgeGetQuote: "Get quote",
  cctpBridgeConfirm: "Confirm bridge",
  cctpBridgeCancel: "Cancel",
  cctpBridgeBack: "Back",
  cctpBridgeSentTitle: "Bridge complete",
  paymentFeeTitle: "Network fee (1Shot Relayer)",
  paymentFeeNativeTitle: "Network fee",
  paymentFeeEstimatedFeeLabel: "Est. fee:",
  paymentFeeFinalFeeLabel: "Final fee:",
  paymentFeePayWithLabel: "Pay with",
  paymentFeeSelectTokenPlaceholder: "Select payment token",
  paymentFeePaidOnNotice: "Paid on {chainLabel}",
  paymentFeeTokenChainLabel: "on {chainLabel}",
  paymentFeePayWithSummary: "Pay with {symbol} on {chainLabel}",
  paymentFeeQuoteFailedError: "Failed to quote fee",
  paymentFeeQuoteUpdatingLabel: "Updating…",
  paymentFeeQuoteValidLabel: "Quote good for {seconds}s",
  paymentFeeInsufficientTokenError:
    "Not enough {symbol} to pay the network fee. Choose another option.",
  paymentFeeAmountPlusFeeError:
    "The amount plus the {fee} {symbol} network fee is more than your balance. Lower the amount or use Max.",
  paymentFeeBlockedFormatNotice:
    "This transaction's format can't be sponsored by the 1Shot Relayer, so the network fee is paid in {symbol}.",
  paymentFeeBlockedDurableNonceNotice:
    "Durable-nonce transactions can't be sponsored by the 1Shot Relayer, so the network fee is paid in {symbol}.",
  paymentFeeBlockedTooLargeNotice:
    "This transaction is too large for the 1Shot Relayer to sponsor, so the network fee is paid in {symbol}.",
  solanaBridgeTitle: "Bridge USDC",
  solanaBridgeBody:
    "Send USDC from Solana to an EVM network. You pay SOL for the burn transaction; Circle mints on the destination.",
  solanaBridgeConfirmTitle: "Confirm bridge",
  solanaBridgeConfirmBody:
    "Review the quote, then confirm to burn USDC on Solana. Destination mint uses Circle Forwarding.",
  solanaBridgeAmountLabel: "Amount",
  solanaBridgeAmountPlaceholder: "0.0",
  solanaBridgeSourceChainLabel: "Source",
  solanaBridgeDestinationLabel: "Destination",
  solanaBridgeDestinationPlaceholder: "Select network",
  solanaBridgeSpeedLabel: "Speed",
  solanaBridgeSpeedFastLabel: "Fast",
  solanaBridgeSpeedSlowLabel: "Standard",
  solanaBridgeRecipientLabel: "Recipient",
  solanaBridgeRecipientHint: "EVM address that receives minted USDC.",
  solanaBridgeEvmRecipientPlaceholder: "0x…",
  solanaBridgeInvalidEvmRecipientError: "Enter a valid EVM address.",
  solanaBridgeGetQuoteLabel: "Get quote",
  solanaBridgeConfirmLabel: "Confirm bridge",
  solanaBridgeCancelLabel: "Cancel",
  solanaBridgeBackLabel: "Back",
  solanaBridgeRetryLabel: "Retry",
  solanaBridgeTransferAmountLabel: "Transfer",
  solanaBridgeForwardFeeLabel: "Forwarding fee",
  solanaBridgeProtocolFeeLabel: "CCTP protocol fee",
  solanaBridgeTotalBurnLabel: "Total burned",
  solanaBridgeNetReceivedLabel: "You receive",
  solanaBridgeSolNetworkFeeHint:
    "You pay SOL for the burn transaction and MessageSent account rent — not a relayer USDC fee.",
  solanaBridgeRelayerRentHint:
    "The 1Shot Relayer pays the network fee. You still pay a small amount of SOL as rent for the MessageSent account.",
  solanaBridgeQuotingLabel: "Fetching quote…",
  solanaBridgeSubmittingLabel: "Submitting burn…",
  solanaBridgePollingLabel: "Waiting for destination mint…",
  solanaBridgeSourceHashLabel: "Source transaction",
  solanaBridgeDestHashLabel: "Destination mint",
  solanaBridgeSuccessTitle: "Bridge complete",
  solanaBridgeSuccessBody: "USDC has been minted on the destination network.",
  solanaBridgeQuoteFailedError: "Could not fetch a bridge quote.",
  solanaBridgeSubmitFailedError: "Bridge failed.",
  solanaBridgeTimeoutError:
    "Destination mint is taking longer than expected. Retry to keep waiting.",
  solanaBridgeInsufficientBalanceError:
    "Insufficient USDC for amount and CCTP fees.",
  solanaBridgeInvalidAmountError: "Enter a valid amount.",
  solanaBridgeNoDestinationError: "Select a destination network.",
  solanaBridgeViewOnExplorerLabel: "View on explorer",
  solanaBridgeDoneLabel: "Done",
  relayerSubmitFinalFeeNotice:
    "The transaction fee changed after signing. Review the final fee before submitting.",
  relayerSubmitSigningMessage: "Approve with your passkey.",
  relayerSubmitSubmittedMessage: "Submitted to the network.",
  relayerSubmitWaitingMessage: "Waiting for on-chain confirmation…",
  passkeyNameFieldLabel: "Account name",
  passkeyNamePlaceholder: "e.g. My wallet",
  passkeyNameEmptyError: "Enter a name for your passkey.",
  passkeyNameTermsOfServiceUrl: "https://1shotapi.com/terms-of-service",
  passkeyNamePrivacyPolicyUrl: "https://1shotapi.com/privacy-policy",
  sendTransactionAccountLabel: "Account",
  sendTransactionContractLabel: "Contract",
  sendTransactionContractCreationLabel: "(contract creation)",
  sendTransactionValueLabel: "Value",
  sendTransactionDataLabel: "Data",
  sendTransactionChainLabel: "Chain",
  confirmTransferAmountLabel: "Amount",
  confirmTransferTokenLabel: "Token",
  confirmTransferReceiverLabel: "To",
  confirmTransferChainLabel: "Network",
  transferTokensBody: "Enter the recipient and amount to send.",
  transferTokensAmountLabel: "Amount",
  transferTokensAmountPlaceholder: "0.0",
  transferTokensRecipientLabel: "Recipient",
  transferTokensRecipientPlaceholder: "0x… or name.eth",
  transferTokensScanQrLabel: "Scan QR",
  transferTokensInvalidAmountError: "Enter a valid amount.",
  transferTokensInsufficientBalanceError: "Insufficient balance.",
  transferTokensInvalidAddressError: "Enter a valid address or ENS name.",
  transferTokensSendFailedError: "Send failed.",
  transferTokensSentBody: "Your transfer has been submitted to the network.",
  transferTokensHashLabel: "Transaction hash",
  transferTokensCopyHashLabel: "Copy hash",
  transferTokensHashCopiedLabel: "Copied",
  transferTokensHashCopyFailedLabel: "Copy failed",
  sendNativeTokenBody:
    "Enter the recipient and amount. Network fees are paid from your balance.",
  sendNativeTokenAmountLabel: "Amount",
  sendNativeTokenAmountPlaceholder: "0.0",
  sendNativeTokenRecipientLabel: "Recipient",
  sendNativeTokenRecipientPlaceholder: "0x… or name.eth",
  sendNativeTokenScanQrLabel: "Scan QR",
  sendNativeTokenFeeEstimatingLabel: "Estimating…",
  sendNativeTokenFeeEstimateFailedError: "Could not estimate network fee.",
  sendNativeTokenYouSendLabel: "You send",
  sendNativeTokenTheyReceiveLabel: "They receive",
  sendNativeTokenInvalidAmountError: "Enter a valid amount.",
  sendNativeTokenInsufficientBalanceError:
    "Insufficient balance for amount plus network fee.",
  sendNativeTokenInvalidAddressError: "Enter a valid address or ENS name.",
  sendNativeTokenSendFailedError: "Send failed.",
  cctpBridgeAmountLabel: "Amount",
  cctpBridgeAmountPlaceholder: "0.0",
  cctpBridgeSourceChainLabel: "Source",
  cctpBridgeDestinationLabel: "Destination",
  cctpBridgeDestinationPlaceholder: "Select network",
  cctpBridgeSpeedLabel: "Speed",
  cctpBridgeSpeedFastLabel: "Fast",
  cctpBridgeSpeedSlowLabel: "Standard",
  cctpBridgeRecipientLabel: "Recipient",
  cctpBridgeRecipientHint: "Always your wallet on the destination network.",
  cctpBridgeSolanaRecipientPlaceholder: "Solana address",
  cctpBridgeSolanaRecipientHint:
    "USDC mints to this wallet’s associated token account. The ATA must already exist.",
  cctpBridgeInvalidSolanaRecipientError: "Enter a valid Solana address.",
  cctpBridgeRetryLabel: "Retry",
  cctpBridgeTransferAmountLabel: "Transfer",
  cctpBridgeForwardFeeLabel: "Forwarding fee",
  cctpBridgeProtocolFeeLabel: "CCTP protocol fee",
  cctpBridgeCctpFeeLabel: "CCTP fees",
  cctpBridgeRelayerFeeLabel: "Relayer fee",
  cctpBridgeTotalBurnLabel: "Total burned",
  cctpBridgeNetReceivedLabel: "You receive",
  cctpBridgeQuotingLabel: "Fetching quote…",
  cctpBridgeSubmittingLabel: "Submitting burn…",
  cctpBridgePollingLabel: "Waiting for destination mint…",
  cctpBridgeSourceHashLabel: "Source transaction",
  cctpBridgeDestHashLabel: "Destination mint",
  cctpBridgeSuccessBody: "USDC has been minted on the destination network.",
  cctpBridgeQuoteFailedError: "Could not fetch a bridge quote.",
  cctpBridgeSubmitFailedError: "Bridge failed.",
  cctpBridgeTimeoutError:
    "Destination mint is taking longer than expected. Retry to keep waiting.",
  cctpBridgeInsufficientBalanceError:
    "Insufficient USDC for amount, CCTP fees, and relayer fee.",
  cctpBridgeInvalidAmountError: "Enter a valid amount.",
  cctpBridgeNoDestinationError: "Select a destination network.",
  cctpBridgeViewOnExplorerLabel: "View on explorer",
  cctpBridgeDoneLabel: "Done",
  grantExecutionPermissionBody:
    "{domain} wants a periodic ERC-20 spending permission for {to} on {chainName}.",
  grantExecutionPermissionHostLabel: "App",
  grantExecutionPermissionToLabel: "Delegate Account",
  grantExecutionPermissionChainLabel: "Network",
  grantExecutionPermissionPermissionTypeLabel: "Permission",
  grantExecutionPermissionTokenLabel: "Token",
  grantExecutionPermissionPeriodAmountLabel: "Amount per period",
  grantExecutionPermissionPeriodAmountPlaceholder: "0.0",
  grantExecutionPermissionPeriodDurationLabel: "Period duration (seconds)",
  grantExecutionPermissionPeriodDurationPlaceholder: "86400",
  grantExecutionPermissionPeriodDurationHint:
    "How often the allowance resets (e.g. 86400 = 1 day).",
  grantExecutionPermissionStartLabel: "Start Time",
  grantExecutionPermissionEndLabel: "End Time",
  grantExecutionPermissionMemoLabel: "Memo",
  grantExecutionPermissionMemoPlaceholder: "Note for your records",
  grantExecutionPermissionInvalidAmountError: "Enter a valid period amount.",
  grantExecutionPermissionInvalidDurationError:
    "Enter a period duration of at least 1 second.",
  grantExecutionPermissionNextLabel: "Next",
  grantExecutionPermissionAppendedCaveatKindLabel: "Additional Restriction",
  grantKitScopeTermsErc20TransferKindLabel: "Transfer ERC-20 Tokens",
  grantKitScopeTermsErc20StreamingKindLabel: "Stream ERC-20 Tokens",
  grantKitScopeTermsNativeTransferKindLabel: "Transfer Native Tokens",
  grantKitScopeTermsNativeStreamingKindLabel: "Stream Native Tokens",
  grantKitScopeTermsNativePeriodTransferKindLabel: "Recurring Native Transfers",
  grantKitScopeTermsErc721TransferKindLabel: "Transfer NFT",
  grantKitScopeTermsOwnershipTransferKindLabel: "Transfer Contract Ownership",
  grantKitScopeTermsFunctionCallKindLabel: "Call Contract Functions",
  grantKitScopeTermsTokenLabel: "Token",
  grantKitScopeTermsMaxAmountLabel: "Max Amount",
  grantKitScopeTermsStreamDurationLabel: "Stream Duration",
  grantKitScopeTermsAmountPerPeriodLabel: "Amount per Period",
  grantKitScopeTermsResetPeriodLabel: "Reset Period",
  grantKitScopeTermsStartsLabel: "Starts",
  grantKitScopeTermsNftContractLabel: "NFT Contract",
  grantKitScopeTermsTokenIdLabel: "Token ID",
  grantKitScopeTermsContractLabel: "Contract",
  grantKitScopeTermsNewOwnerLabel: "New Owner",
  grantKitScopeTermsNewOwnerAnyLabel: "Set at execution time",
  grantKitScopeTermsAllowedContractsLabel: "Allowed Contracts",
  grantKitScopeTermsAllowedFunctionsLabel: "Allowed Functions",
  grantKitScopeTermsMaxValueLabel: "Max Value",
  grantKitScopeTermsPinnedParametersLabel: "Pinned Parameters",
  grantLiFiSwapPermissionTitle: "Permission Request",
  grantLiFiSwapPermissionBody:
    "{domain} wants a periodic LiFi swap permission for {to} on {chainName}.",
  grantLiFiSwapPermissionQuoteNote:
    "Each swap still requires a signed quote from the quote signer within these terms.",
  grantLiFiSwapPermissionPermissionKindLabel: "Periodic Swap Permission",
  grantLiFiSwapPermissionAmountLabel: "Periodic Budget",
  grantLiFiSwapPermissionTransferWindowLabel: "Budget Refresh Period",
  grantLiFiSwapPermissionEndLabel: "End Time",
  grantLiFiSwapPermissionViewOnExplorerLabel: "View on explorer",
  grantLiFiSwapPermissionHostLabel: "App",
  grantLiFiSwapPermissionToLabel: "Delegate Account",
  grantLiFiSwapPermissionChainLabel: "Network",
  grantLiFiSwapPermissionPermissionTypeLabel: "Permission",
  grantLiFiSwapPermissionTokenLabel: "Input token",
  grantLiFiSwapPermissionPeriodAmountLabel: "Spend up to (per period)",
  grantLiFiSwapPermissionPeriodAmountPlaceholder: "0.0",
  grantLiFiSwapPermissionPeriodDurationLabel: "Period duration (seconds)",
  grantLiFiSwapPermissionPeriodDurationPlaceholder: "86400",
  grantLiFiSwapPermissionPeriodDurationHint:
    "How often the input budget resets (e.g. 86400 = 1 day).",
  grantLiFiSwapPermissionStartLabel: "Start Time",
  grantLiFiSwapPermissionSlippageLabel: "Max slippage",
  grantLiFiSwapPermissionSlippageHint:
    "Basis points; 50 = 0.5%. Must be less than 10000.",
  grantLiFiSwapPermissionLifiDiamondLabel: "Via LiFi Diamond",
  grantLiFiSwapPermissionQuoteSignerLabel: "Quotes signed by",
  grantLiFiSwapPermissionOutputAssetLabel: "Output asset",
  grantLiFiSwapPermissionOutputRecipientLabel: "Deliver to",
  grantLiFiSwapPermissionDestinationChainLabel: "Destination chain",
  grantLiFiSwapPermissionMemoLabel: "Memo",
  grantLiFiSwapPermissionMemoPlaceholder: "Note for your records",
  grantLiFiSwapPermissionInvalidAmountError: "Enter a valid period amount.",
  grantLiFiSwapPermissionInvalidDurationError:
    "Enter a period duration of at least 1 second.",
  grantLiFiSwapPermissionInvalidSlippageError:
    "Enter slippage as an integer between 0 and 9999.",
  grantLiFiSwapPermissionRejectLabel: "Reject",
  grantLiFiSwapPermissionNextLabel: "Next",
  grantLiFiSwapPermissionGrantLabel: "Grant",
  grantLiFiApprovePermissionTitle: "Permission Request",
  grantLiFiApprovePermissionBody:
    "{domain} wants permission for {to} to approve the LiFi Diamond to spend a token on {chainName}.",
  grantLiFiApprovePermissionPermissionKindLabel: "Swap Token Approval",
  grantLiFiApprovePermissionViewOnExplorerLabel: "View on explorer",
  grantLiFiApprovePermissionHostLabel: "App",
  grantLiFiApprovePermissionToLabel: "Delegate Account",
  grantLiFiApprovePermissionChainLabel: "Network",
  grantLiFiApprovePermissionPermissionTypeLabel: "Permission",
  grantLiFiApprovePermissionTokenLabel: "Token",
  grantLiFiApprovePermissionSpenderLabel: "Spender (LiFi Diamond)",
  grantLiFiApprovePermissionMemoLabel: "Memo",
  grantLiFiApprovePermissionMemoPlaceholder: "Note for your records",
  grantLiFiApprovePermissionRejectLabel: "Reject",
  grantLiFiApprovePermissionNextLabel: "Next",
  grantLiFiApprovePermissionGrantLabel: "Grant",
  cancelDelegationBody:
    "Cancel this spending permission on {chainName}? This submits an on-chain transaction and requires a small fee.",
  cancelDelegationHostLabel: "App",
  cancelDelegationChainLabel: "Network",
  cancelDelegationSigningMessage: "Confirm in the signing panel…",
  cancelDelegationWaitingMessage: "Waiting for on-chain confirmation…",
  passkeyPromptUnlockBody: "Confirm with your passkey to unlock this wallet.",
  passkeyPromptCreateBody:
    "Follow the device prompts to create a passkey and unlock this wallet. You may be asked to confirm twice.",
  passkeyPromptSignBody: "Confirm with your passkey to approve this signature.",
  passkeyPromptEncryptBody:
    "Confirm with your passkey to encrypt data for secure storage.",
  passkeyPromptDecryptBody:
    "Confirm with your passkey to decrypt stored wallet data.",
  passkeyPromptRelayerAuthBody: "Confirm with your passkey to authenticate.",
  passkeyPromptWalletUpgradeTitle: "Authorize upgrading your wallet",
  passkeyPromptWalletUpgradeBody:
    "Confirm with your passkey for a one-time smart account upgrade.",
  passkeyPromptApproveTransactionTitle: "Approve transaction",
  passkeyPromptApproveTransactionBody:
    "Confirm with your passkey to authorize this transaction.",
  passkeyPromptAdjustFeeTitle: "Confirm fee update",
  passkeyPromptAdjustFeeBody:
    "Confirm with your passkey to authorize the updated relayer fee for this transaction.",
  passkeyPromptBackupBody:
    "Confirm with your passkey to create an encrypted recovery backup.",
  passkeyPromptExportPrivateKeyBody:
    "Confirm with your passkey to reveal your private key.",
  credentialOfferOfferedHeading: "Offered credentials:",
  credentialOfferPasskeyNote:
    "You may be asked to verify with your passkey after you continue.",
  credentialPresentationCredentialDetail:
    "Credential: {credentialType} from {credentialIssuer}",
  credentialPresentationClaimsHeading: "Claims to disclose:",
  credentialPresentationPasskeyNote:
    "You may be asked to verify with your passkey after you continue.",
  credentialsLoadingBody: "Loading…",
  credentialsLoadFailedError: "Failed to load credentials",
  credentialsRefreshFailedError: "Failed to refresh from relayer",
  credentialsNotFoundError: "Credential not found in local cache.",
  credentialsOpenFailedError: "Failed to open credential",
  credentialsTypeColumn: "Type",
  credentialsIssuerColumn: "Issuer",
  credentialsIssuedColumn: "Issued",
  credentialsDetailFallbackTitle: "Credential",
  credentialsIssuerLabel: "Issuer",
  credentialsFormatLabel: "Format",
  credentialsIssuedLabel: "Issued",
  credentialsValidUntilLabel: "Valid until",
  credentialsIdLabel: "Id",
  credentialsClaimsLoading: "Loading claims…",
  credentialsClaimsEmpty: "No claims.",
  delegationsLoadingBody: "Loading…",
  delegationsLoadFailedError: "Failed to load permissions",
  delegationsRefreshFailedError: "Failed to refresh from relayer",
  delegationsCancelFailedError: "Failed to cancel permission",
  delegationsNotFoundError: "Permission not found in local cache.",
  delegationsPeriodSummary: "{amount} {symbol} every {duration}",
  delegationsPermissionSummary: "{permissionType} → {to}",
  delegationsSwapSummary: "{amount} {symbol} every {duration} → {dest}",
  delegationsApproveSummary: "Approve {symbol} for LiFi",
  balancesEmptyCountLabel: "No assets tracked yet.",
  balancesCountLabel: "{count} asset(s)",
  balancesAddLabel: "Add asset",
  balancesLoadingBody: "Loading…",
  balancesEmptyBody:
    "Add an asset yourself or accept a host addAsset request to start tracking balances.",
  balancesLoadFailedError: "Failed to load tracked assets",
  balancesRefreshFailedError: "Failed to refresh balances",
  balancesAddFailedError: "Failed to add asset",
  balancesInvalidAddressError: "Enter a valid 0x address.",
  balancesAssetColumn: "Asset",
  balancesChainColumn: "Chain",
  balancesBalanceColumn: "Balance",
  balancesViewLabel: "View",
  balancesCloseLabel: "Close",
  balancesAddDialogTitle: "Add asset",
  balancesAddDialogBody:
    "Track an ERC-20 (or other) contract on the currently selected network.",
  balancesAddressLabel: "Contract address",
  balancesAddressPlaceholder: "0x…",
  balancesAddDialogCancelLabel: "Cancel",
  balancesAddDialogSubmitLabel: "Add",
  balancesAddConfirmTitle: "Add asset",
  balancesAddConfirmBody:
    "The connected app is requesting to add a custom token to your wallet for tracking. Please verify the contract details before proceeding.",
  balancesAddConfirmRejectLabel: "Reject",
  balancesAddConfirmAcceptLabel: "Add",
  balancesBalanceUnavailable: "—",
  balancesBalanceNonErc20: "—",
  exportPrivateKeyCloseLabel: "Close",
  exportPrivateKeyCancelledError: "Passkey prompt was cancelled or blocked.",
  exportPrivateKeyFailedError: "Could not export private key.",
  importPrivateKeyCloseLabel: "Close",
  importPrivateKeyImportingBody:
    "Enter your private key in the secure panel, then confirm.",
  importPrivateKeyCancelledError: "Import was cancelled.",
  importPrivateKeyInvalidKeyError:
    "That does not look like a valid private key.",
  importPrivateKeyFailedError: "Could not import private key.",
  advancedOptionsOnboardingLabel: "Advanced options",
  advancedOptionsExportLabel: "Export private key",
  advancedOptionsImportLabel: "Import private key",
  advancedOptionsCloseLabel: "Close",
  confirmTransferTitle: "Confirm Transfer",
  confirmTransferBody:
    "{domain} is requesting to send tokens from your wallet. Review the amount and recipient before confirming.",
  confirmTransferConfirm: "Confirm",
  confirmTransferReject: "Reject",
  confirmTransferIntentLabel: "Transfer",
  confirmApproveTitle: "Confirm approval",
  confirmApproveBody:
    "{domain} is requesting permission to spend tokens from your wallet. Review the amount and spender before confirming.",
  confirmApproveSpenderLabel: "Spender",
  confirmApproveIntentLabel: "Approve",
  onrampTitle: "Onramp with Circle",
  onrampBody:
    "Purchase {token} on {network} with Circle Onramp. Pay with card or bank transfer—you receive {token} 1-to-1.",
  onrampDestinationLabel: "To",
  onrampCloseLabel: "Close",
  onrampOpenLabel: "Start now",
  onrampReopenLabel: "Reopen onramp",
  onrampLoadingLabel: "Loading onramp…",
  onrampPreparingLabel: "Preparing onramp…",
  onrampPopupReadyBody:
    "Tap Start now to continue in a new window. Your browser may block the window if you wait too long after this screen appears.",
  onrampPopupOpenedBody:
    "Complete your purchase in the Circle window, then close this screen.",
  transferTokensTitle: "Send",
  transferTokensSend: "Send",
  transferTokensCancel: "Cancel",
  transferTokensSentTitle: "Transaction sent",
  transferTokensViewExplorer: "View on explorer",
  transferTokensDone: "Done",
  sendNativeTokenTitle: "Send",
  sendNativeTokenSend: "Send",
  sendNativeTokenCancel: "Cancel",
  sendNativeTokenMax: "Max",
  sendNativeTokenFee: "Estimated network fee",
  grantPermissionTitle: "Permission Request",
  grantPermissionKindLabel: "Periodic Spending Permission",
  grantPermissionAmountLabel: "Periodic Budget",
  grantPermissionTransferWindowLabel: "Budget Refresh Period",
  grantPermissionJustificationLabel: "Justification",
  grantPermissionViewOnExplorerLabel: "View on explorer",
  grantPermissionAdvancedLabel: "Advanced",
  grantPermissionGrant: "Grant",
  grantPermissionReject: "Reject",
  cancelDelegationTitle: "Cancel permission",
  cancelDelegationConfirm: "Cancel permission",
  cancelDelegationReject: "Keep",
  cancelDelegationSkipOnchainLabel: "Skip onchain cancellation",
  cancelDelegationInsufficientBalanceError:
    "Insufficient balance to pay the network fee on {chainName}. Choose another payment token.",
  activateOfflinePermissionsTitle: "Activate offline permissions",
  activateOfflinePermissionsBody:
    "This is your first time using offline permissions. You must activate the feature on your account with a one-time transaction.",
  activateOfflinePermissionsChainsLabel: "Networks to activate",
  activateOfflinePermissionsPayFromLabel: "Pay fee from",
  activateOfflinePermissionsFeeLabel: "Activation fee",
  activateOfflinePermissionsInsufficientBalanceError:
    "Insufficient USDC to pay the activation fee on {chainName}.",
  activateOfflinePermissionsNoUsdcError:
    "Hold USDC on Arc or a requested network to activate offline permissions.",
  activateOfflinePermissionsConfirm: "Activate",
  activateOfflinePermissionsReject: "Cancel",
  passkeyPromptUnlockTitle: "Unlock with passkey",
  passkeyPromptCreateTitle: "Create passkey",
  passkeyPromptSignTitle: "Confirm with passkey",
  passkeyPromptEncryptTitle: "Encrypt with passkey",
  passkeyPromptDecryptTitle: "Decrypt with passkey",
  passkeyPromptRelayerTitle: "Authenticate with passkey",
  passkeyPromptBackupTitle: "Confirm backup",
  passkeyPromptExportPrivateKeyTitle: "Export private key",
  exportPrivateKeyTitle: "Export private key",
  exportPrivateKeyContinue: "Export key",
  exportPrivateKeyCancel: "Cancel",
  importPrivateKeyTitle: "Import private key",
  importPrivateKeyBody: "Paste a private key to unlock this tab only.",
  importPrivateKeyContinue: "Import key",
  importPrivateKeyCancel: "Cancel",
  advancedOptionsTitle: "Advanced options",
  advancedOptionsMenuLabel: "Advanced options",
  advancedOptionsBody:
    "Import or export your private key, or switch to a different passkey account.",
  advancedOptionsChangeAccountLabel: "Change account",
  bitcoinAssetName: "Bitcoin",
  bitcoinAssetSymbol: "BTC",
  bitcoinLoadingBody: "Loading…",
  bitcoinLoadFailedError: "Failed to load Bitcoin balance",
  bitcoinRecipientPlaceholder: "bc1q… or tb1q…",
  bitcoinInvalidAddressError: "Enter a valid SegWit (bc1q / tb1q) address.",
  bitcoinUnconfirmedLabel: "(Unconfirmed)",
  solanaAssetName: "Solana",
  solanaAssetSymbol: "SOL",
  solanaLoadingBody: "Loading…",
  solanaLoadFailedError: "Failed to load Solana balance",
  solanaRecipientPlaceholder: "Solana address…",
  solanaInvalidAddressError: "Enter a valid Solana address.",
  solanaReceiveTokenNote:
    "Share your wallet address. Senders create token accounts as needed — you do not need a separate token account address.",
  solanaAddAssetTitle: "Add Solana asset",
  solanaAddAssetBody:
    "Enter an SPL mint address on the current Solana network. Creating the token account costs a small SOL rent deposit (reclaimable later if you close the account).",
  solanaAddAssetRentWarning: "Estimated rent: ~{rent} SOL (+ network fee).",
  solanaMintAddressLabel: "Mint address",
  solanaMintAddressPlaceholder: "Mint address…",
  solanaInvalidMintError: "Enter a valid Solana mint address.",
  solanaAddAssetCancelLabel: "Cancel",
  solanaAddAssetSubmitLabel: "Create & track",
  solanaAddAssetBusyLabel: "Creating…",
  solanaAddAssetFailedError: "Failed to add Solana asset",
  solanaAddAssetInsufficientSolError:
    "Not enough SOL for token account rent and network fee.",
  solanaSendSplTitle: "Send {symbol}",
  solanaCreateRecipientAtaWarning:
    "Recipient has no token account yet. Creating one costs ~{rent} SOL (paid by you).",
  solanaInsufficientSolForAtaError:
    "Not enough SOL to create the recipient token account.",
  solanaRemoveAssetLabel: "Remove",
  solanaCloseAtaLabel: "Close account & remove",
  solanaCloseAtaBusyLabel: "Closing…",
  solanaCloseAtaBody:
    "Closes your token account, returns ~{rent} SOL rent to you, and stops tracking. Balance must be zero.",
  solanaCloseAtaMustEmptyError:
    "Send all tokens first — the token account must be empty to close.",
  solanaCloseAtaFailedError: "Failed to close token account",
  solanaStopTrackingLabel: "Stop tracking",
  solanaStopTrackingBody:
    "Hides this asset in the wallet. Your on-chain token account stays open until you close it.",
  solanaSendMaxLabel: "Max",
  solanaSendRecipientRentError:
    "This address is new to Solana. Send at least {minimum} SOL to open it.",
  solanaSendSenderRentError:
    "Solana wallets must keep at least {minimum} SOL or be emptied completely. Lower the amount or use Max.",
  solanaSendRequirementsLoadError:
    "Couldn't check the recipient account. Try again.",
  solanaSenderRentReserveError:
    "This would leave less than Solana's {minimum} SOL minimum in your wallet. Add SOL and try again.",
};

export const OCEAN_PRESET: IStyleFormState = {
  ...ACME_PRESET,
  productName: "Ocean Wallet",
  tagline: "Host configure preset",
  primary: "#0e7490",
  primaryForeground: "#ffffff",
  background: "#f0f9ff",
  foreground: "#164e63",
  muted: "#e0f2fe",
  mutedForeground: "#0e7490",
  border: "#bae6fd",
  accent: "#cffafe",
  accentForeground: "#155e75",
  radius: "0.75rem",
  connectTitle: "Connect to Ocean",
  setupTitle: "Welcome aboard",
  setupCreate: "Create Ocean account",
  passkeyTitle: "Name your Ocean passkey",
  signTitle: "Sign with Ocean",
  signLabel: "Approve",
  typedTitle: "Ocean typed data",
  txTitle: "Ocean transaction",
  credOfferTitle: "Accept Ocean credential?",
  credPresentTitle: "Share with verifier?",
  balTabLabel: "Balances",
  receiveTitle: "Receive to Ocean",
  receiveBody: "Scan or copy your {chainLabel} Ocean address.",
  exportPrivateKeyTitle: "Export Ocean private key",
  importPrivateKeyTitle: "Import Ocean private key",
};

export const DEFAULTS_PRESET: IStyleFormState = {
  ...ACME_PRESET,
  productName: "1Shot Wallet",
  tagline: "Passkey-secured embedded wallet",
  primary: "#171717",
  primaryForeground: "#fafafa",
  background: "#ffffff",
  foreground: "#171717",
  muted: "#f5f5f5",
  mutedForeground: "#737373",
  border: "#e5e5e5",
  accent: "#f5f5f5",
  accentForeground: "#171717",
  radius: "0.625rem",
  connectTitle: "Connect wallet",
  connectBody: "",
  connectContinue: "Continue",
  setupTitle: "Set up your wallet",
  setupBody: "",
  setupCreate: "Create account",
  passkeyTitle: "Name your passkey",
  passkeyBody: "",
  passkeyContinue: "Continue",
  passkeyTermsPrefix: "I agree to the",
  passkeyTermsOfServiceLabel: "Terms of Service",
  passkeyTermsJoiner: "and",
  passkeyPrivacyLabel: "Privacy Policy",
  passkeyTermsError:
    "Accept the Terms of Service and Privacy Policy to continue.",
  signTitle: "Sign message",
  signBody:
    "{domain} is requesting a signature from your Ethereum account. This will not spend tokens or change on-chain balances.",
  signNetworkLabel: "Network",
  signAccountLabel: "Account",
  signMessageLabel: "Message",
  signLabel: "Sign",
  signSigningHint: "Confirm in the signing panel…",
  typedTitle: "Signature request",
  txTitle: "Send transaction",
  txSignLabel: "Sign",
  callsTitle: "Send calls",
  callsSign: "Confirm",
  siweTitle: "Sign-in request",
  siweBody:
    "{domain} is requesting to sign in with your Ethereum account. This will not spend tokens or change on-chain balances.",
  siweNetworkLabel: "Network",
  siweSigningInWithLabel: "Signing in with",
  siweMessageLabel: "Message",
  siweUriLabel: "URI",
  siweVersionLabel: "Version",
  siweNonceLabel: "Nonce",
  siweIssuedAtLabel: "Issued at",
  siweExpirationTimeLabel: "Expiration time",
  siweNotBeforeLabel: "Not before",
  siweResourcesLabel: "Resources",
  siweRejectLabel: "Cancel",
  siweSignLabel: "Sign in",
  siweSigningHint: "Confirm in the signing panel…",
  solanaSignTitle: "Sign message",
  solanaSignBody:
    "{domain} is requesting a signature from your Solana account. This will not spend tokens or change on-chain balances.",
  solanaSignNetworkLabel: "Network",
  solanaSignAccountLabel: "Account",
  solanaSignMessageLabel: "Message",
  solanaSignLabel: "Sign",
  solanaSignReject: "Reject",
  solanaSignSigningHint: "Confirm in the signing panel…",
  credOfferTitle: "Accept credential offer?",
  credOfferBody: "",
  credPresentTitle: "Share credential?",
  credPresentBody: "",
  credTabLabel: "Credentials",
  credEmptyCount: "No credentials stored yet.",
  credCountLabel: "{count} credential(s)",
  credEmptyBody:
    "Accept an offer or refresh from the relayer to sync credentials.",
  credRefresh: "Refresh",
  credView: "View",
  credDetailDescription: "Full credential details and claims.",
  credClaimsHeading: "Claims",
  credClose: "Close",
  delTabLabel: "Delegations",
  delEmptyCount: "No spending permissions yet.",
  delCountLabel: "{count} permission(s)",
  delEmptyBody:
    "Permissions granted to apps appear here. Refresh to sync from the vault.",
  delRefresh: "Refresh",
  delCancel: "Cancel",
  delNoMemo: "No memo",
  balTabLabel: "Balances",
  balRefresh: "Refresh",
  receiveLabel: "Receive",
  receiveTitle: "Receive",
  receiveBody: "Scan this QR code or copy your {chainLabel} address.",
  receiveAddressLabel: "Address",
  receiveQrAlt: "{chainLabel} wallet address",
  receiveCopyLabel: "Copy address",
  receiveCopiedLabel: "Address copied",
  receiveCopyFailedLabel: "Copy failed",
  receiveCloseLabel: "Close",
  sendLabel: "Send",
  bridgeLabel: "Bridge",
  cctpBridgeTitle: "Bridge USDC",
  cctpBridgeBody:
    "Send USDC to another network. Circle mints on the destination — you never pay native gas.",
  cctpBridgeConfirmTitle: "Confirm bridge",
  cctpBridgeConfirmBody:
    "Review the quote, then confirm to burn USDC on the source network.",
  cctpBridgeGetQuote: "Get quote",
  cctpBridgeConfirm: "Confirm bridge",
  cctpBridgeCancel: "Cancel",
  cctpBridgeBack: "Back",
  cctpBridgeSentTitle: "Bridge complete",
  confirmTransferTitle: "Confirm transfer",
  confirmTransferBody:
    "{domain} is requesting to send tokens from your wallet. Review the amount and recipient before confirming.",
  confirmTransferConfirm: "Confirm",
  confirmTransferReject: "Reject",
  confirmTransferIntentLabel: "Transfer",
  confirmApproveTitle: "Confirm approval",
  confirmApproveBody:
    "{domain} is requesting permission to spend tokens from your wallet. Review the amount and spender before confirming.",
  confirmApproveSpenderLabel: "Spender",
  confirmApproveIntentLabel: "Approve",
  onrampTitle: "Onramp with Circle",
  onrampBody:
    "Purchase {token} on {network} with Circle Onramp. Pay with card or bank transfer—you receive {token} 1-to-1.",
  onrampDestinationLabel: "To",
  onrampCloseLabel: "Close",
  onrampOpenLabel: "Start now",
  onrampReopenLabel: "Reopen onramp",
  onrampLoadingLabel: "Loading onramp…",
  onrampPreparingLabel: "Preparing onramp…",
  onrampPopupReadyBody:
    "Tap Start now to continue in a new window. Your browser may block the window if you wait too long after this screen appears.",
  onrampPopupOpenedBody:
    "Complete your purchase in the Circle window, then close this screen.",
  transferTokensTitle: "Send",
  transferTokensSend: "Send",
  transferTokensCancel: "Cancel",
  transferTokensSentTitle: "Transaction sent",
  transferTokensViewExplorer: "View on explorer",
  transferTokensDone: "Done",
  sendNativeTokenTitle: "Send",
  sendNativeTokenSend: "Send",
  sendNativeTokenCancel: "Cancel",
  sendNativeTokenMax: "Max",
  sendNativeTokenFee: "Estimated network fee",
  grantPermissionTitle: "Permission Request",
  grantPermissionKindLabel: "Periodic Spending Permission",
  grantPermissionAmountLabel: "Periodic Budget",
  grantPermissionTransferWindowLabel: "Budget Refresh Period",
  grantPermissionJustificationLabel: "Justification",
  grantPermissionViewOnExplorerLabel: "View on explorer",
  grantPermissionAdvancedLabel: "Advanced",
  grantPermissionGrant: "Grant",
  grantPermissionReject: "Reject",
  cancelDelegationTitle: "Cancel permission",
  cancelDelegationConfirm: "Cancel permission",
  cancelDelegationReject: "Keep",
  cancelDelegationSkipOnchainLabel: "Skip onchain cancellation",
  cancelDelegationInsufficientBalanceError:
    "Insufficient balance to pay the network fee on {chainName}. Choose another payment token.",
  activateOfflinePermissionsTitle: "Activate offline permissions",
  activateOfflinePermissionsBody:
    "This is your first time using offline permissions. You must activate the feature on your account with a one-time transaction.",
  activateOfflinePermissionsChainsLabel: "Networks to activate",
  activateOfflinePermissionsPayFromLabel: "Pay fee from",
  activateOfflinePermissionsFeeLabel: "Activation fee",
  activateOfflinePermissionsInsufficientBalanceError:
    "Insufficient USDC to pay the activation fee on {chainName}.",
  activateOfflinePermissionsNoUsdcError:
    "Hold USDC on Arc or a requested network to activate offline permissions.",
  activateOfflinePermissionsConfirm: "Activate",
  activateOfflinePermissionsReject: "Cancel",
  passkeyPromptUnlockTitle: "Unlock with passkey",
  passkeyPromptCreateTitle: "Create passkey",
  passkeyPromptSignTitle: "Confirm with passkey",
  passkeyPromptEncryptTitle: "Encrypt with passkey",
  passkeyPromptDecryptTitle: "Decrypt with passkey",
  passkeyPromptRelayerTitle: "Authenticate with passkey",
  passkeyPromptBackupTitle: "Confirm backup",
  passkeyPromptExportPrivateKeyTitle: "Export private key",
  exportPrivateKeyTitle: "Export private key",
  importPrivateKeyTitle: "Import private key",
  importPrivateKeyBody: "",
  advancedOptionsTitle: "Advanced options",
  advancedOptionsMenuLabel: "",
  advancedOptionsBody: "",
  advancedOptionsChangeAccountLabel: "",
  bitcoinAssetName: "",
  bitcoinAssetSymbol: "",
  bitcoinLoadingBody: "",
  bitcoinLoadFailedError: "",
  bitcoinRecipientPlaceholder: "",
  bitcoinInvalidAddressError: "",
  bitcoinUnconfirmedLabel: "",
  solanaAssetName: "",
  solanaAssetSymbol: "",
  solanaLoadingBody: "",
  solanaLoadFailedError: "",
  solanaRecipientPlaceholder: "",
  solanaInvalidAddressError: "",
  solanaReceiveTokenNote: "",
  solanaAddAssetTitle: "",
  solanaAddAssetBody: "",
  solanaAddAssetRentWarning: "",
  solanaMintAddressLabel: "",
  solanaMintAddressPlaceholder: "",
  solanaInvalidMintError: "",
  solanaAddAssetCancelLabel: "",
  solanaAddAssetSubmitLabel: "",
  solanaAddAssetBusyLabel: "",
  solanaAddAssetFailedError: "",
  solanaAddAssetInsufficientSolError: "",
  solanaSendSplTitle: "",
  solanaCreateRecipientAtaWarning: "",
  solanaInsufficientSolForAtaError: "",
  solanaRemoveAssetLabel: "",
  solanaCloseAtaLabel: "",
  solanaCloseAtaBusyLabel: "",
  solanaCloseAtaBody: "",
  solanaCloseAtaMustEmptyError: "",
  solanaCloseAtaFailedError: "",
  solanaStopTrackingLabel: "",
  solanaStopTrackingBody: "",
  solanaSendMaxLabel: "",
  solanaSendRecipientRentError: "",
  solanaSendSenderRentError: "",
  solanaSendRequirementsLoadError: "",
  solanaSenderRentReserveError: "",
};

function put(target: Record<string, string>, key: string, value: string): void {
  const trimmed = value.trim();
  if (trimmed) target[key] = trimmed;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return undefined;
}

function mergeRecordObjects(
  base: Record<string, unknown> | undefined,
  patch: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  if (!patch) {
    return base;
  }
  if (!base) {
    return patch;
  }
  const result: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    const existing = result[key];
    if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value) &&
      typeof existing === "object" &&
      existing !== null &&
      !Array.isArray(existing)
    ) {
      result[key] = mergeRecordObjects(
        existing as Record<string, unknown>,
        value as Record<string, unknown>,
      );
    } else {
      result[key] = value;
    }
  }
  return result;
}

/** Deep-merge partial configure payloads for reconnect bookkeeping. */
export function mergeConfigurePayload(
  accumulated: Record<string, unknown> | null,
  patch: Record<string, unknown>,
): Record<string, unknown> {
  if (!accumulated) {
    return patch;
  }
  const result: Record<string, unknown> = { ...accumulated, ...patch };
  if (patch.theme !== undefined || accumulated.theme !== undefined) {
    result.theme = mergeRecordObjects(
      asRecord(accumulated.theme),
      asRecord(patch.theme),
    );
  }
  if (patch.copy !== undefined || accumulated.copy !== undefined) {
    result.copy = mergeRecordObjects(
      asRecord(accumulated.copy),
      asRecord(patch.copy),
    );
  }
  if (patch.features !== undefined || accumulated.features !== undefined) {
    result.features = mergeRecordObjects(
      asRecord(accumulated.features),
      asRecord(patch.features),
    );
  }
  if (patch.dark !== undefined) {
    result.dark = patch.dark;
  }
  if (patch.destinationUrl !== undefined) {
    result.destinationUrl = patch.destinationUrl;
  }
  return result;
}

function buildThemeObject(form: IStyleFormState): Record<string, string> {
  const theme: Record<string, string> = {};
  put(theme, "primary", form.primary);
  put(theme, "primaryForeground", form.primaryForeground);
  put(theme, "background", form.background);
  put(theme, "foreground", form.foreground);
  put(theme, "muted", form.muted);
  put(theme, "mutedForeground", form.mutedForeground);
  put(theme, "border", form.border);
  put(theme, "accent", form.accent);
  put(theme, "accentForeground", form.accentForeground);
  put(theme, "radius", form.radius);
  put(theme, "fontSans", form.fontSans);
  return theme;
}

function buildFeaturesObject(form: IStyleFormState): Record<string, unknown> {
  return {
    hideCloseBox: form.hideCloseBox,
    disableCredentials: form.disableCredentials,
    disableDelegations: form.disableDelegations,
    allowedChains: [...form.allowedChainIds],
  };
}

function buildBasicIdentityCopy(
  form: IStyleFormState,
): Record<string, unknown> {
  const copy: Record<string, unknown> = {};
  put(copy as Record<string, string>, "productName", form.productName);
  put(copy as Record<string, string>, "tagline", form.tagline);
  put(copy as Record<string, string>, "logoUrl", form.logoUrl);
  return copy;
}

/** Nested modal/tab copy only (excludes productName, tagline, logoUrl). */
function buildNestedCopyFromForm(
  form: IStyleFormState,
): Record<string, unknown> {
  const copy: Record<string, unknown> = {};

  const connect: Record<string, string> = {};
  put(connect, "title", form.connectTitle);
  put(connect, "body", form.connectBody);
  put(connect, "continueLabel", form.connectContinue);
  put(connect, "rejectLabel", form.connectReject);
  if (Object.keys(connect).length > 0) copy.connect = connect;

  const walletSetup: Record<string, string> = {};
  put(walletSetup, "title", form.setupTitle);
  put(walletSetup, "body", form.setupBody);
  put(walletSetup, "createLabel", form.setupCreate);
  put(walletSetup, "loginLabel", form.setupLogin);
  put(walletSetup, "cancelLabel", form.setupCancel);
  put(walletSetup, "passkeyTimeoutError", form.setupPasskeyTimeoutError);
  put(walletSetup, "passkeyFailedError", form.setupPasskeyFailedError);
  if (Object.keys(walletSetup).length > 0) copy.walletSetup = walletSetup;

  const account: Record<string, string> = {};
  put(account, "selectNetworkTitle", form.selectNetworkTitle);
  put(account, "selectNetworkCancelLabel", form.selectNetworkCancelLabel);
  put(account, "copyAddressLabel", form.copyAddressLabel);
  put(account, "addressCopiedLabel", form.addressCopiedLabel);
  put(account, "addressCopyFailedLabel", form.addressCopyFailedLabel);
  if (Object.keys(account).length > 0) copy.account = account;

  const passkeyName: Record<string, string> = {};
  put(passkeyName, "title", form.passkeyTitle);
  put(passkeyName, "body", form.passkeyBody);
  put(passkeyName, "continueLabel", form.passkeyContinue);
  put(passkeyName, "cancelLabel", form.passkeyCancel);
  put(passkeyName, "termsAcceptancePrefix", form.passkeyTermsPrefix);
  put(passkeyName, "termsOfServiceLabel", form.passkeyTermsOfServiceLabel);
  put(passkeyName, "termsAcceptanceJoiner", form.passkeyTermsJoiner);
  put(passkeyName, "privacyPolicyLabel", form.passkeyPrivacyLabel);
  put(passkeyName, "termsAcceptanceError", form.passkeyTermsError);
  put(passkeyName, "fieldLabel", form.passkeyNameFieldLabel);
  put(passkeyName, "placeholder", form.passkeyNamePlaceholder);
  put(passkeyName, "emptyError", form.passkeyNameEmptyError);
  put(passkeyName, "termsOfServiceUrl", form.passkeyNameTermsOfServiceUrl);
  put(passkeyName, "privacyPolicyUrl", form.passkeyNamePrivacyPolicyUrl);
  if (Object.keys(passkeyName).length > 0) copy.passkeyName = passkeyName;

  const personalSign: Record<string, string> = {};
  put(personalSign, "title", form.signTitle);
  put(personalSign, "body", form.signBody);
  put(personalSign, "networkLabel", form.signNetworkLabel);
  put(personalSign, "accountLabel", form.signAccountLabel);
  put(personalSign, "messageLabel", form.signMessageLabel);
  put(personalSign, "signLabel", form.signLabel);
  put(personalSign, "rejectLabel", form.signReject);
  put(personalSign, "signingHint", form.signSigningHint);
  if (Object.keys(personalSign).length > 0) copy.personalSign = personalSign;

  const typedData: Record<string, string> = {};
  put(typedData, "title", form.typedTitle);
  put(typedData, "body", form.typedBody);
  put(typedData, "networkLabel", form.typedNetworkLabel);
  put(typedData, "requestFromLabel", form.typedRequestFromLabel);
  put(typedData, "accountLabel", form.typedAccountLabel);
  put(typedData, "interactingWithLabel", form.typedInteractingWithLabel);
  put(typedData, "primaryTypeLabel", form.typedPrimaryTypeLabel);
  put(typedData, "messageSectionLabel", form.typedMessageSectionLabel);
  put(typedData, "signLabel", form.typedSignLabel);
  put(typedData, "rejectLabel", form.typedReject);
  put(typedData, "signingHint", form.typedSigningHint);
  if (Object.keys(typedData).length > 0) copy.typedData = typedData;

  const siwe: Record<string, string> = {};
  put(siwe, "title", form.siweTitle);
  put(siwe, "body", form.siweBody);
  put(siwe, "networkLabel", form.siweNetworkLabel);
  put(siwe, "signingInWithLabel", form.siweSigningInWithLabel);
  put(siwe, "messageLabel", form.siweMessageLabel);
  put(siwe, "uriLabel", form.siweUriLabel);
  put(siwe, "versionLabel", form.siweVersionLabel);
  put(siwe, "nonceLabel", form.siweNonceLabel);
  put(siwe, "issuedAtLabel", form.siweIssuedAtLabel);
  put(siwe, "expirationTimeLabel", form.siweExpirationTimeLabel);
  put(siwe, "notBeforeLabel", form.siweNotBeforeLabel);
  put(siwe, "resourcesLabel", form.siweResourcesLabel);
  put(siwe, "rejectLabel", form.siweRejectLabel);
  put(siwe, "signLabel", form.siweSignLabel);
  put(siwe, "signingHint", form.siweSigningHint);
  if (Object.keys(siwe).length > 0) copy.siwe = siwe;

  const solanaSign: Record<string, string> = {};
  put(solanaSign, "title", form.solanaSignTitle);
  put(solanaSign, "body", form.solanaSignBody);
  put(solanaSign, "networkLabel", form.solanaSignNetworkLabel);
  put(solanaSign, "accountLabel", form.solanaSignAccountLabel);
  put(solanaSign, "messageLabel", form.solanaSignMessageLabel);
  put(solanaSign, "signLabel", form.solanaSignLabel);
  put(solanaSign, "rejectLabel", form.solanaSignReject);
  put(solanaSign, "signingHint", form.solanaSignSigningHint);
  if (Object.keys(solanaSign).length > 0) copy.solanaSign = solanaSign;

  const solanaSignAndSend: Record<string, string> = {};
  put(solanaSignAndSend, "titleSign", form.solanaTxTitleSign);
  put(solanaSignAndSend, "titleSignAndSend", form.solanaTxTitleSignAndSend);
  put(solanaSignAndSend, "bodySign", form.solanaTxBodySign);
  put(solanaSignAndSend, "bodySignAndSend", form.solanaTxBodySignAndSend);
  put(solanaSignAndSend, "networkLabel", form.solanaTxNetworkLabel);
  put(solanaSignAndSend, "accountLabel", form.solanaTxAccountLabel);
  put(solanaSignAndSend, "feePayerLabel", form.solanaTxFeePayerLabel);
  put(solanaSignAndSend, "instructionsLabel", form.solanaTxInstructionsLabel);
  put(solanaSignAndSend, "rejectLabel", form.solanaTxRejectLabel);
  put(solanaSignAndSend, "signLabel", form.solanaTxSignLabel);
  put(solanaSignAndSend, "signAndSendLabel", form.solanaTxSignAndSendLabel);
  put(solanaSignAndSend, "signingHint", form.solanaTxSigningHint);
  put(solanaSignAndSend, "submittingHint", form.solanaTxSubmittingHint);
  put(
    solanaSignAndSend,
    "relayerFeePayerLabel",
    form.solanaTxRelayerFeePayerLabel,
  );
  put(
    solanaSignAndSend,
    "relayerFeeInstruction",
    form.solanaTxRelayerFeeInstruction,
  );
  if (Object.keys(solanaSignAndSend).length > 0) {
    copy.solanaSignAndSend = solanaSignAndSend;
  }

  const siws: Record<string, string> = {};
  put(siws, "title", form.siwsTitle);
  put(siws, "body", form.siwsBody);
  put(siws, "networkLabel", form.siwsNetworkLabel);
  put(siws, "signingInWithLabel", form.siwsSigningInWithLabel);
  put(siws, "messageLabel", form.siwsMessageLabel);
  put(siws, "uriLabel", form.siwsUriLabel);
  put(siws, "versionLabel", form.siwsVersionLabel);
  put(siws, "nonceLabel", form.siwsNonceLabel);
  put(siws, "issuedAtLabel", form.siwsIssuedAtLabel);
  put(siws, "expirationTimeLabel", form.siwsExpirationTimeLabel);
  put(siws, "notBeforeLabel", form.siwsNotBeforeLabel);
  put(siws, "resourcesLabel", form.siwsResourcesLabel);
  put(siws, "rejectLabel", form.siwsRejectLabel);
  put(siws, "signLabel", form.siwsSignLabel);
  put(siws, "signingHint", form.siwsSigningHint);
  if (Object.keys(siws).length > 0) copy.siws = siws;

  const sendTransaction: Record<string, string> = {};
  put(sendTransaction, "title", form.txTitle);
  put(sendTransaction, "signLabel", form.txSignLabel);
  put(sendTransaction, "rejectLabel", form.txReject);
  put(sendTransaction, "accountLabel", form.sendTransactionAccountLabel);
  put(sendTransaction, "contractLabel", form.sendTransactionContractLabel);
  put(
    sendTransaction,
    "contractCreationLabel",
    form.sendTransactionContractCreationLabel,
  );
  put(sendTransaction, "valueLabel", form.sendTransactionValueLabel);
  put(sendTransaction, "dataLabel", form.sendTransactionDataLabel);
  put(sendTransaction, "chainLabel", form.sendTransactionChainLabel);
  if (Object.keys(sendTransaction).length > 0) {
    copy.sendTransaction = sendTransaction;
  }

  const sendCalls: Record<string, string> = {};
  put(sendCalls, "title", form.callsTitle);
  put(sendCalls, "body", form.callsBody);
  put(sendCalls, "callLabel", form.callsCallLabel);
  put(sendCalls, "rejectLabel", form.callsReject);
  put(sendCalls, "signLabel", form.callsSign);
  if (Object.keys(sendCalls).length > 0) {
    copy.sendCalls = sendCalls;
  }

  const showCallsStatus: Record<string, string> = {};
  put(showCallsStatus, "title", form.callsStatusTitle);
  put(showCallsStatus, "closeLabel", form.callsStatusClose);
  put(showCallsStatus, "pendingLabel", form.callsStatusPending);
  put(showCallsStatus, "confirmedLabel", form.callsStatusConfirmed);
  put(showCallsStatus, "failedLabel", form.callsStatusFailed);
  put(showCallsStatus, "revertedLabel", form.callsStatusReverted);
  put(showCallsStatus, "callLabel", form.callsStatusCallLabel);
  if (Object.keys(showCallsStatus).length > 0) {
    copy.showCallsStatus = showCallsStatus;
  }

  const clearSigning: Record<string, string> = {};
  put(clearSigning, "moreDetailsLabel", form.clearMoreDetailsLabel);
  put(clearSigning, "rawTransactionLabel", form.clearRawTransactionLabel);
  put(clearSigning, "rawMessageLabel", form.clearRawMessageLabel);
  put(clearSigning, "nativeValueLabel", form.clearNativeValueLabel);
  put(clearSigning, "provenanceText", form.clearProvenanceText);
  if (Object.keys(clearSigning).length > 0) {
    copy.clearSigning = clearSigning;
  }

  const confirmTransfer: Record<string, string> = {};
  put(confirmTransfer, "title", form.confirmTransferTitle);
  put(confirmTransfer, "body", form.confirmTransferBody);
  put(confirmTransfer, "confirmLabel", form.confirmTransferConfirm);
  put(confirmTransfer, "rejectLabel", form.confirmTransferReject);
  put(confirmTransfer, "intentLabel", form.confirmTransferIntentLabel);
  put(confirmTransfer, "amountLabel", form.confirmTransferAmountLabel);
  put(confirmTransfer, "tokenLabel", form.confirmTransferTokenLabel);
  put(confirmTransfer, "receiverLabel", form.confirmTransferReceiverLabel);
  put(confirmTransfer, "chainLabel", form.confirmTransferChainLabel);
  if (Object.keys(confirmTransfer).length > 0) {
    copy.confirmTransfer = confirmTransfer;
  }

  const confirmApprove: Record<string, string> = {};
  put(confirmApprove, "title", form.confirmApproveTitle);
  put(confirmApprove, "body", form.confirmApproveBody);
  put(confirmApprove, "spenderLabel", form.confirmApproveSpenderLabel);
  put(confirmApprove, "intentLabel", form.confirmApproveIntentLabel);
  if (Object.keys(confirmApprove).length > 0) {
    copy.confirmApprove = confirmApprove;
  }

  const onramp: Record<string, string> = {};
  put(onramp, "title", form.onrampTitle);
  put(onramp, "body", form.onrampBody);
  put(onramp, "destinationLabel", form.onrampDestinationLabel);
  put(onramp, "closeLabel", form.onrampCloseLabel);
  put(onramp, "openLabel", form.onrampOpenLabel);
  put(onramp, "reopenLabel", form.onrampReopenLabel);
  put(onramp, "loadingLabel", form.onrampLoadingLabel);
  put(onramp, "preparingLabel", form.onrampPreparingLabel);
  put(onramp, "popupReadyBody", form.onrampPopupReadyBody);
  put(onramp, "popupOpenedBody", form.onrampPopupOpenedBody);
  if (Object.keys(onramp).length > 0) {
    copy.onramp = onramp;
  }

  const transferTokens: Record<string, string> = {};
  put(transferTokens, "title", form.transferTokensTitle);
  put(transferTokens, "sendLabel", form.transferTokensSend);
  put(transferTokens, "cancelLabel", form.transferTokensCancel);
  put(transferTokens, "sentTitle", form.transferTokensSentTitle);
  put(transferTokens, "viewOnExplorerLabel", form.transferTokensViewExplorer);
  put(transferTokens, "doneLabel", form.transferTokensDone);
  put(transferTokens, "body", form.transferTokensBody);
  put(transferTokens, "amountLabel", form.transferTokensAmountLabel);
  put(
    transferTokens,
    "amountPlaceholder",
    form.transferTokensAmountPlaceholder,
  );
  put(transferTokens, "recipientLabel", form.transferTokensRecipientLabel);
  put(
    transferTokens,
    "recipientPlaceholder",
    form.transferTokensRecipientPlaceholder,
  );
  put(transferTokens, "scanQrLabel", form.transferTokensScanQrLabel);
  put(
    transferTokens,
    "invalidAmountError",
    form.transferTokensInvalidAmountError,
  );
  put(
    transferTokens,
    "insufficientBalanceError",
    form.transferTokensInsufficientBalanceError,
  );
  put(
    transferTokens,
    "invalidAddressError",
    form.transferTokensInvalidAddressError,
  );
  put(transferTokens, "sendFailedError", form.transferTokensSendFailedError);
  put(transferTokens, "sentBody", form.transferTokensSentBody);
  put(transferTokens, "hashLabel", form.transferTokensHashLabel);
  put(transferTokens, "copyHashLabel", form.transferTokensCopyHashLabel);
  put(transferTokens, "hashCopiedLabel", form.transferTokensHashCopiedLabel);
  put(
    transferTokens,
    "hashCopyFailedLabel",
    form.transferTokensHashCopyFailedLabel,
  );
  if (Object.keys(transferTokens).length > 0) {
    copy.transferTokens = transferTokens;
  }

  const sendNativeToken: Record<string, string> = {};
  put(sendNativeToken, "title", form.sendNativeTokenTitle);
  put(sendNativeToken, "sendLabel", form.sendNativeTokenSend);
  put(sendNativeToken, "cancelLabel", form.sendNativeTokenCancel);
  put(sendNativeToken, "maxLabel", form.sendNativeTokenMax);
  put(sendNativeToken, "feeLabel", form.sendNativeTokenFee);
  put(sendNativeToken, "body", form.sendNativeTokenBody);
  put(sendNativeToken, "amountLabel", form.sendNativeTokenAmountLabel);
  put(
    sendNativeToken,
    "amountPlaceholder",
    form.sendNativeTokenAmountPlaceholder,
  );
  put(sendNativeToken, "recipientLabel", form.sendNativeTokenRecipientLabel);
  put(
    sendNativeToken,
    "recipientPlaceholder",
    form.sendNativeTokenRecipientPlaceholder,
  );
  put(sendNativeToken, "scanQrLabel", form.sendNativeTokenScanQrLabel);
  put(
    sendNativeToken,
    "feeEstimatingLabel",
    form.sendNativeTokenFeeEstimatingLabel,
  );
  put(
    sendNativeToken,
    "feeEstimateFailedError",
    form.sendNativeTokenFeeEstimateFailedError,
  );
  put(sendNativeToken, "youSendLabel", form.sendNativeTokenYouSendLabel);
  put(
    sendNativeToken,
    "theyReceiveLabel",
    form.sendNativeTokenTheyReceiveLabel,
  );
  put(
    sendNativeToken,
    "invalidAmountError",
    form.sendNativeTokenInvalidAmountError,
  );
  put(
    sendNativeToken,
    "insufficientBalanceError",
    form.sendNativeTokenInsufficientBalanceError,
  );
  put(
    sendNativeToken,
    "invalidAddressError",
    form.sendNativeTokenInvalidAddressError,
  );
  put(sendNativeToken, "sendFailedError", form.sendNativeTokenSendFailedError);
  if (Object.keys(sendNativeToken).length > 0) {
    copy.sendNativeToken = sendNativeToken;
  }

  const grantExecutionPermission: Record<string, string> = {};
  put(grantExecutionPermission, "title", form.grantPermissionTitle);
  put(
    grantExecutionPermission,
    "permissionKindLabel",
    form.grantPermissionKindLabel,
  );
  put(grantExecutionPermission, "amountLabel", form.grantPermissionAmountLabel);
  put(
    grantExecutionPermission,
    "transferWindowLabel",
    form.grantPermissionTransferWindowLabel,
  );
  put(
    grantExecutionPermission,
    "justificationLabel",
    form.grantPermissionJustificationLabel,
  );
  put(
    grantExecutionPermission,
    "viewOnExplorerLabel",
    form.grantPermissionViewOnExplorerLabel,
  );
  put(
    grantExecutionPermission,
    "advancedLabel",
    form.grantPermissionAdvancedLabel,
  );
  put(grantExecutionPermission, "grantLabel", form.grantPermissionGrant);
  put(grantExecutionPermission, "rejectLabel", form.grantPermissionReject);
  put(grantExecutionPermission, "body", form.grantExecutionPermissionBody);
  put(
    grantExecutionPermission,
    "hostLabel",
    form.grantExecutionPermissionHostLabel,
  );
  put(
    grantExecutionPermission,
    "toLabel",
    form.grantExecutionPermissionToLabel,
  );
  put(
    grantExecutionPermission,
    "chainLabel",
    form.grantExecutionPermissionChainLabel,
  );
  put(
    grantExecutionPermission,
    "permissionTypeLabel",
    form.grantExecutionPermissionPermissionTypeLabel,
  );
  put(
    grantExecutionPermission,
    "tokenLabel",
    form.grantExecutionPermissionTokenLabel,
  );
  put(
    grantExecutionPermission,
    "periodAmountLabel",
    form.grantExecutionPermissionPeriodAmountLabel,
  );
  put(
    grantExecutionPermission,
    "periodAmountPlaceholder",
    form.grantExecutionPermissionPeriodAmountPlaceholder,
  );
  put(
    grantExecutionPermission,
    "periodDurationLabel",
    form.grantExecutionPermissionPeriodDurationLabel,
  );
  put(
    grantExecutionPermission,
    "periodDurationPlaceholder",
    form.grantExecutionPermissionPeriodDurationPlaceholder,
  );
  put(
    grantExecutionPermission,
    "periodDurationHint",
    form.grantExecutionPermissionPeriodDurationHint,
  );
  put(
    grantExecutionPermission,
    "startLabel",
    form.grantExecutionPermissionStartLabel,
  );
  put(
    grantExecutionPermission,
    "endLabel",
    form.grantExecutionPermissionEndLabel,
  );
  put(
    grantExecutionPermission,
    "memoLabel",
    form.grantExecutionPermissionMemoLabel,
  );
  put(
    grantExecutionPermission,
    "memoPlaceholder",
    form.grantExecutionPermissionMemoPlaceholder,
  );
  put(
    grantExecutionPermission,
    "invalidAmountError",
    form.grantExecutionPermissionInvalidAmountError,
  );
  put(
    grantExecutionPermission,
    "invalidDurationError",
    form.grantExecutionPermissionInvalidDurationError,
  );
  put(
    grantExecutionPermission,
    "nextLabel",
    form.grantExecutionPermissionNextLabel,
  );
  put(
    grantExecutionPermission,
    "appendedCaveatKindLabel",
    form.grantExecutionPermissionAppendedCaveatKindLabel,
  );
  if (Object.keys(grantExecutionPermission).length > 0) {
    copy.grantExecutionPermission = grantExecutionPermission;
  }

  const cancelDelegation: Record<string, string> = {};
  put(cancelDelegation, "title", form.cancelDelegationTitle);
  put(cancelDelegation, "confirmLabel", form.cancelDelegationConfirm);
  put(cancelDelegation, "rejectLabel", form.cancelDelegationReject);
  put(
    cancelDelegation,
    "skipOnchainLabel",
    form.cancelDelegationSkipOnchainLabel,
  );
  put(
    cancelDelegation,
    "insufficientBalanceError",
    form.cancelDelegationInsufficientBalanceError,
  );
  put(cancelDelegation, "body", form.cancelDelegationBody);
  put(cancelDelegation, "hostLabel", form.cancelDelegationHostLabel);
  put(cancelDelegation, "chainLabel", form.cancelDelegationChainLabel);
  put(cancelDelegation, "signingMessage", form.cancelDelegationSigningMessage);
  put(cancelDelegation, "waitingMessage", form.cancelDelegationWaitingMessage);
  if (Object.keys(cancelDelegation).length > 0) {
    copy.cancelDelegation = cancelDelegation;
  }

  const activateOfflinePermissions: Record<string, string> = {};
  put(
    activateOfflinePermissions,
    "title",
    form.activateOfflinePermissionsTitle,
  );
  put(activateOfflinePermissions, "body", form.activateOfflinePermissionsBody);
  put(
    activateOfflinePermissions,
    "chainsLabel",
    form.activateOfflinePermissionsChainsLabel,
  );
  put(
    activateOfflinePermissions,
    "payFromLabel",
    form.activateOfflinePermissionsPayFromLabel,
  );
  put(
    activateOfflinePermissions,
    "feeLabel",
    form.activateOfflinePermissionsFeeLabel,
  );
  put(
    activateOfflinePermissions,
    "insufficientBalanceError",
    form.activateOfflinePermissionsInsufficientBalanceError,
  );
  put(
    activateOfflinePermissions,
    "noUsdcError",
    form.activateOfflinePermissionsNoUsdcError,
  );
  put(
    activateOfflinePermissions,
    "confirmLabel",
    form.activateOfflinePermissionsConfirm,
  );
  put(
    activateOfflinePermissions,
    "rejectLabel",
    form.activateOfflinePermissionsReject,
  );
  if (Object.keys(activateOfflinePermissions).length > 0) {
    copy.activateOfflinePermissions = activateOfflinePermissions;
  }

  const passkeyPrompt: Record<string, Record<string, string>> = {};
  const unlock: Record<string, string> = {};
  put(unlock, "title", form.passkeyPromptUnlockTitle);
  put(unlock, "body", form.passkeyPromptUnlockBody);
  if (Object.keys(unlock).length > 0) {
    passkeyPrompt.unlock = unlock;
  }
  const create: Record<string, string> = {};
  put(create, "title", form.passkeyPromptCreateTitle);
  put(create, "body", form.passkeyPromptCreateBody);
  if (Object.keys(create).length > 0) {
    passkeyPrompt.create = create;
  }
  const sign: Record<string, string> = {};
  put(sign, "title", form.passkeyPromptSignTitle);
  put(sign, "body", form.passkeyPromptSignBody);
  if (Object.keys(sign).length > 0) {
    passkeyPrompt.sign = sign;
  }
  const encrypt: Record<string, string> = {};
  put(encrypt, "title", form.passkeyPromptEncryptTitle);
  put(encrypt, "body", form.passkeyPromptEncryptBody);
  if (Object.keys(encrypt).length > 0) {
    passkeyPrompt.encrypt = encrypt;
  }
  const decrypt: Record<string, string> = {};
  put(decrypt, "title", form.passkeyPromptDecryptTitle);
  put(decrypt, "body", form.passkeyPromptDecryptBody);
  if (Object.keys(decrypt).length > 0) {
    passkeyPrompt.decrypt = decrypt;
  }
  const relayerAuth: Record<string, string> = {};
  put(relayerAuth, "title", form.passkeyPromptRelayerTitle);
  put(relayerAuth, "body", form.passkeyPromptRelayerAuthBody);
  if (Object.keys(relayerAuth).length > 0) {
    passkeyPrompt.relayerAuth = relayerAuth;
  }
  const backup: Record<string, string> = {};
  put(backup, "title", form.passkeyPromptBackupTitle);
  put(backup, "body", form.passkeyPromptBackupBody);
  if (Object.keys(backup).length > 0) {
    passkeyPrompt.backup = backup;
  }
  const exportPrivateKeyPrompt: Record<string, string> = {};
  put(exportPrivateKeyPrompt, "title", form.passkeyPromptExportPrivateKeyTitle);
  put(exportPrivateKeyPrompt, "body", form.passkeyPromptExportPrivateKeyBody);
  if (Object.keys(exportPrivateKeyPrompt).length > 0) {
    passkeyPrompt.exportPrivateKey = exportPrivateKeyPrompt;
  }
  const walletUpgrade: Record<string, string> = {};
  put(walletUpgrade, "title", form.passkeyPromptWalletUpgradeTitle);
  put(walletUpgrade, "body", form.passkeyPromptWalletUpgradeBody);
  if (Object.keys(walletUpgrade).length > 0) {
    passkeyPrompt.walletUpgrade = walletUpgrade;
  }
  const approveTransaction: Record<string, string> = {};
  put(approveTransaction, "title", form.passkeyPromptApproveTransactionTitle);
  put(approveTransaction, "body", form.passkeyPromptApproveTransactionBody);
  if (Object.keys(approveTransaction).length > 0) {
    passkeyPrompt.approveTransaction = approveTransaction;
  }
  const adjustFee: Record<string, string> = {};
  put(adjustFee, "title", form.passkeyPromptAdjustFeeTitle);
  put(adjustFee, "body", form.passkeyPromptAdjustFeeBody);
  if (Object.keys(adjustFee).length > 0) {
    passkeyPrompt.adjustFee = adjustFee;
  }
  if (Object.keys(passkeyPrompt).length > 0) {
    copy.passkeyPrompt = passkeyPrompt;
  }

  const credentialOffer: Record<string, string> = {};
  put(credentialOffer, "title", form.credOfferTitle);
  put(credentialOffer, "body", form.credOfferBody);
  put(credentialOffer, "acceptLabel", form.credOfferAccept);
  put(credentialOffer, "rejectLabel", form.credOfferReject);
  put(credentialOffer, "offeredHeading", form.credentialOfferOfferedHeading);
  put(credentialOffer, "passkeyNote", form.credentialOfferPasskeyNote);
  if (Object.keys(credentialOffer).length > 0) {
    copy.credentialOffer = credentialOffer;
  }

  const credentialPresentation: Record<string, string> = {};
  put(credentialPresentation, "title", form.credPresentTitle);
  put(credentialPresentation, "body", form.credPresentBody);
  put(credentialPresentation, "shareLabel", form.credPresentShare);
  put(credentialPresentation, "rejectLabel", form.credPresentReject);
  put(
    credentialPresentation,
    "credentialDetail",
    form.credentialPresentationCredentialDetail,
  );
  put(
    credentialPresentation,
    "claimsHeading",
    form.credentialPresentationClaimsHeading,
  );
  put(
    credentialPresentation,
    "passkeyNote",
    form.credentialPresentationPasskeyNote,
  );
  if (Object.keys(credentialPresentation).length > 0) {
    copy.credentialPresentation = credentialPresentation;
  }

  const credentials: Record<string, string> = {};
  put(credentials, "tabLabel", form.credTabLabel);
  put(credentials, "emptyCountLabel", form.credEmptyCount);
  put(credentials, "countLabel", form.credCountLabel);
  put(credentials, "emptyBody", form.credEmptyBody);
  put(credentials, "refreshLabel", form.credRefresh);
  put(credentials, "viewLabel", form.credView);
  put(credentials, "detailDescription", form.credDetailDescription);
  put(credentials, "claimsHeading", form.credClaimsHeading);
  put(credentials, "closeLabel", form.credClose);
  put(credentials, "loadingBody", form.credentialsLoadingBody);
  put(credentials, "loadFailedError", form.credentialsLoadFailedError);
  put(credentials, "refreshFailedError", form.credentialsRefreshFailedError);
  put(credentials, "notFoundError", form.credentialsNotFoundError);
  put(credentials, "openFailedError", form.credentialsOpenFailedError);
  put(credentials, "typeColumn", form.credentialsTypeColumn);
  put(credentials, "issuerColumn", form.credentialsIssuerColumn);
  put(credentials, "issuedColumn", form.credentialsIssuedColumn);
  put(credentials, "detailFallbackTitle", form.credentialsDetailFallbackTitle);
  put(credentials, "issuerLabel", form.credentialsIssuerLabel);
  put(credentials, "formatLabel", form.credentialsFormatLabel);
  put(credentials, "issuedLabel", form.credentialsIssuedLabel);
  put(credentials, "validUntilLabel", form.credentialsValidUntilLabel);
  put(credentials, "idLabel", form.credentialsIdLabel);
  put(credentials, "claimsLoading", form.credentialsClaimsLoading);
  put(credentials, "claimsEmpty", form.credentialsClaimsEmpty);
  if (Object.keys(credentials).length > 0) copy.credentials = credentials;

  const delegations: Record<string, string> = {};
  put(delegations, "tabLabel", form.delTabLabel);
  put(delegations, "emptyCountLabel", form.delEmptyCount);
  put(delegations, "countLabel", form.delCountLabel);
  put(delegations, "emptyBody", form.delEmptyBody);
  put(delegations, "refreshLabel", form.delRefresh);
  put(delegations, "cancelLabel", form.delCancel);
  put(delegations, "noMemoLabel", form.delNoMemo);
  put(delegations, "loadingBody", form.delegationsLoadingBody);
  put(delegations, "loadFailedError", form.delegationsLoadFailedError);
  put(delegations, "refreshFailedError", form.delegationsRefreshFailedError);
  put(delegations, "cancelFailedError", form.delegationsCancelFailedError);
  put(delegations, "notFoundError", form.delegationsNotFoundError);
  put(delegations, "periodSummary", form.delegationsPeriodSummary);
  put(delegations, "permissionSummary", form.delegationsPermissionSummary);
  put(delegations, "swapSummary", form.delegationsSwapSummary);
  put(delegations, "approveSummary", form.delegationsApproveSummary);
  if (Object.keys(delegations).length > 0) copy.delegations = delegations;

  const balances: Record<string, string> = {};
  put(balances, "tabLabel", form.balTabLabel);
  put(balances, "refreshLabel", form.balRefresh);
  put(balances, "receiveLabel", form.receiveLabel);
  put(balances, "receiveTitle", form.receiveTitle);
  put(balances, "receiveBody", form.receiveBody);
  put(balances, "receiveAddressLabel", form.receiveAddressLabel);
  put(balances, "receiveQrAlt", form.receiveQrAlt);
  put(balances, "receiveCopyLabel", form.receiveCopyLabel);
  put(balances, "receiveCopiedLabel", form.receiveCopiedLabel);
  put(balances, "receiveCopyFailedLabel", form.receiveCopyFailedLabel);
  put(balances, "receiveCloseLabel", form.receiveCloseLabel);
  put(balances, "sendLabel", form.sendLabel);
  put(balances, "bridgeLabel", form.bridgeLabel);
  put(balances, "emptyCountLabel", form.balancesEmptyCountLabel);
  put(balances, "countLabel", form.balancesCountLabel);
  put(balances, "addLabel", form.balancesAddLabel);
  put(balances, "loadingBody", form.balancesLoadingBody);
  put(balances, "emptyBody", form.balancesEmptyBody);
  put(balances, "loadFailedError", form.balancesLoadFailedError);
  put(balances, "refreshFailedError", form.balancesRefreshFailedError);
  put(balances, "addFailedError", form.balancesAddFailedError);
  put(balances, "invalidAddressError", form.balancesInvalidAddressError);
  put(balances, "assetColumn", form.balancesAssetColumn);
  put(balances, "chainColumn", form.balancesChainColumn);
  put(balances, "balanceColumn", form.balancesBalanceColumn);
  put(balances, "viewLabel", form.balancesViewLabel);
  put(balances, "closeLabel", form.balancesCloseLabel);
  put(balances, "addDialogTitle", form.balancesAddDialogTitle);
  put(balances, "addDialogBody", form.balancesAddDialogBody);
  put(balances, "addressLabel", form.balancesAddressLabel);
  put(balances, "addressPlaceholder", form.balancesAddressPlaceholder);
  put(balances, "addDialogCancelLabel", form.balancesAddDialogCancelLabel);
  put(balances, "addDialogSubmitLabel", form.balancesAddDialogSubmitLabel);
  put(balances, "addConfirmTitle", form.balancesAddConfirmTitle);
  put(balances, "addConfirmBody", form.balancesAddConfirmBody);
  put(balances, "addConfirmRejectLabel", form.balancesAddConfirmRejectLabel);
  put(balances, "addConfirmAcceptLabel", form.balancesAddConfirmAcceptLabel);
  put(balances, "balanceUnavailable", form.balancesBalanceUnavailable);
  put(balances, "balanceNonErc20", form.balancesBalanceNonErc20);
  if (Object.keys(balances).length > 0) copy.balances = balances;

  const cctpBridge: Record<string, string> = {};
  put(cctpBridge, "title", form.cctpBridgeTitle);
  put(cctpBridge, "body", form.cctpBridgeBody);
  put(cctpBridge, "confirmTitle", form.cctpBridgeConfirmTitle);
  put(cctpBridge, "confirmBody", form.cctpBridgeConfirmBody);
  put(cctpBridge, "getQuoteLabel", form.cctpBridgeGetQuote);
  put(cctpBridge, "confirmLabel", form.cctpBridgeConfirm);
  put(cctpBridge, "cancelLabel", form.cctpBridgeCancel);
  put(cctpBridge, "backLabel", form.cctpBridgeBack);
  put(cctpBridge, "successTitle", form.cctpBridgeSentTitle);
  put(cctpBridge, "amountLabel", form.cctpBridgeAmountLabel);
  put(cctpBridge, "amountPlaceholder", form.cctpBridgeAmountPlaceholder);
  put(cctpBridge, "sourceChainLabel", form.cctpBridgeSourceChainLabel);
  put(cctpBridge, "destinationLabel", form.cctpBridgeDestinationLabel);
  put(
    cctpBridge,
    "destinationPlaceholder",
    form.cctpBridgeDestinationPlaceholder,
  );
  put(cctpBridge, "speedLabel", form.cctpBridgeSpeedLabel);
  put(cctpBridge, "speedFastLabel", form.cctpBridgeSpeedFastLabel);
  put(cctpBridge, "speedSlowLabel", form.cctpBridgeSpeedSlowLabel);
  put(cctpBridge, "recipientLabel", form.cctpBridgeRecipientLabel);
  put(cctpBridge, "recipientHint", form.cctpBridgeRecipientHint);
  put(
    cctpBridge,
    "solanaRecipientPlaceholder",
    form.cctpBridgeSolanaRecipientPlaceholder,
  );
  put(cctpBridge, "solanaRecipientHint", form.cctpBridgeSolanaRecipientHint);
  put(
    cctpBridge,
    "invalidSolanaRecipientError",
    form.cctpBridgeInvalidSolanaRecipientError,
  );
  put(cctpBridge, "retryLabel", form.cctpBridgeRetryLabel);
  put(cctpBridge, "transferAmountLabel", form.cctpBridgeTransferAmountLabel);
  put(cctpBridge, "forwardFeeLabel", form.cctpBridgeForwardFeeLabel);
  put(cctpBridge, "protocolFeeLabel", form.cctpBridgeProtocolFeeLabel);
  put(cctpBridge, "cctpFeeLabel", form.cctpBridgeCctpFeeLabel);
  put(cctpBridge, "relayerFeeLabel", form.cctpBridgeRelayerFeeLabel);
  put(cctpBridge, "totalBurnLabel", form.cctpBridgeTotalBurnLabel);
  put(cctpBridge, "netReceivedLabel", form.cctpBridgeNetReceivedLabel);
  put(cctpBridge, "quotingLabel", form.cctpBridgeQuotingLabel);
  put(cctpBridge, "submittingLabel", form.cctpBridgeSubmittingLabel);
  put(cctpBridge, "pollingLabel", form.cctpBridgePollingLabel);
  put(cctpBridge, "sourceHashLabel", form.cctpBridgeSourceHashLabel);
  put(cctpBridge, "destHashLabel", form.cctpBridgeDestHashLabel);
  put(cctpBridge, "successBody", form.cctpBridgeSuccessBody);
  put(cctpBridge, "quoteFailedError", form.cctpBridgeQuoteFailedError);
  put(cctpBridge, "submitFailedError", form.cctpBridgeSubmitFailedError);
  put(cctpBridge, "timeoutError", form.cctpBridgeTimeoutError);
  put(
    cctpBridge,
    "insufficientBalanceError",
    form.cctpBridgeInsufficientBalanceError,
  );
  put(cctpBridge, "invalidAmountError", form.cctpBridgeInvalidAmountError);
  put(cctpBridge, "noDestinationError", form.cctpBridgeNoDestinationError);
  put(cctpBridge, "viewOnExplorerLabel", form.cctpBridgeViewOnExplorerLabel);
  put(cctpBridge, "doneLabel", form.cctpBridgeDoneLabel);
  if (Object.keys(cctpBridge).length > 0) copy.cctpBridge = cctpBridge;

  const paymentFee: Record<string, string> = {};
  put(paymentFee, "title", form.paymentFeeTitle);
  put(paymentFee, "nativeTitle", form.paymentFeeNativeTitle);
  put(paymentFee, "estimatedFeeLabel", form.paymentFeeEstimatedFeeLabel);
  put(paymentFee, "finalFeeLabel", form.paymentFeeFinalFeeLabel);
  put(paymentFee, "payWithLabel", form.paymentFeePayWithLabel);
  put(
    paymentFee,
    "selectTokenPlaceholder",
    form.paymentFeeSelectTokenPlaceholder,
  );
  put(paymentFee, "paidOnNotice", form.paymentFeePaidOnNotice);
  put(paymentFee, "tokenChainLabel", form.paymentFeeTokenChainLabel);
  put(paymentFee, "payWithSummary", form.paymentFeePayWithSummary);
  put(paymentFee, "quoteFailedError", form.paymentFeeQuoteFailedError);
  put(paymentFee, "quoteUpdatingLabel", form.paymentFeeQuoteUpdatingLabel);
  put(paymentFee, "quoteValidLabel", form.paymentFeeQuoteValidLabel);
  put(
    paymentFee,
    "insufficientTokenError",
    form.paymentFeeInsufficientTokenError,
  );
  put(paymentFee, "amountPlusFeeError", form.paymentFeeAmountPlusFeeError);
  put(paymentFee, "blockedFormatNotice", form.paymentFeeBlockedFormatNotice);
  put(
    paymentFee,
    "blockedDurableNonceNotice",
    form.paymentFeeBlockedDurableNonceNotice,
  );
  put(
    paymentFee,
    "blockedTooLargeNotice",
    form.paymentFeeBlockedTooLargeNotice,
  );
  if (Object.keys(paymentFee).length > 0) copy.paymentFee = paymentFee;

  const solanaBridge: Record<string, string> = {};
  put(solanaBridge, "title", form.solanaBridgeTitle);
  put(solanaBridge, "body", form.solanaBridgeBody);
  put(solanaBridge, "confirmTitle", form.solanaBridgeConfirmTitle);
  put(solanaBridge, "confirmBody", form.solanaBridgeConfirmBody);
  put(solanaBridge, "amountLabel", form.solanaBridgeAmountLabel);
  put(solanaBridge, "amountPlaceholder", form.solanaBridgeAmountPlaceholder);
  put(solanaBridge, "sourceChainLabel", form.solanaBridgeSourceChainLabel);
  put(solanaBridge, "destinationLabel", form.solanaBridgeDestinationLabel);
  put(
    solanaBridge,
    "destinationPlaceholder",
    form.solanaBridgeDestinationPlaceholder,
  );
  put(solanaBridge, "speedLabel", form.solanaBridgeSpeedLabel);
  put(solanaBridge, "speedFastLabel", form.solanaBridgeSpeedFastLabel);
  put(solanaBridge, "speedSlowLabel", form.solanaBridgeSpeedSlowLabel);
  put(solanaBridge, "recipientLabel", form.solanaBridgeRecipientLabel);
  put(solanaBridge, "recipientHint", form.solanaBridgeRecipientHint);
  put(
    solanaBridge,
    "evmRecipientPlaceholder",
    form.solanaBridgeEvmRecipientPlaceholder,
  );
  put(
    solanaBridge,
    "invalidEvmRecipientError",
    form.solanaBridgeInvalidEvmRecipientError,
  );
  put(solanaBridge, "getQuoteLabel", form.solanaBridgeGetQuoteLabel);
  put(solanaBridge, "confirmLabel", form.solanaBridgeConfirmLabel);
  put(solanaBridge, "cancelLabel", form.solanaBridgeCancelLabel);
  put(solanaBridge, "backLabel", form.solanaBridgeBackLabel);
  put(solanaBridge, "retryLabel", form.solanaBridgeRetryLabel);
  put(
    solanaBridge,
    "transferAmountLabel",
    form.solanaBridgeTransferAmountLabel,
  );
  put(solanaBridge, "forwardFeeLabel", form.solanaBridgeForwardFeeLabel);
  put(solanaBridge, "protocolFeeLabel", form.solanaBridgeProtocolFeeLabel);
  put(solanaBridge, "totalBurnLabel", form.solanaBridgeTotalBurnLabel);
  put(solanaBridge, "netReceivedLabel", form.solanaBridgeNetReceivedLabel);
  put(solanaBridge, "solNetworkFeeHint", form.solanaBridgeSolNetworkFeeHint);
  put(solanaBridge, "relayerRentHint", form.solanaBridgeRelayerRentHint);
  put(solanaBridge, "quotingLabel", form.solanaBridgeQuotingLabel);
  put(solanaBridge, "submittingLabel", form.solanaBridgeSubmittingLabel);
  put(solanaBridge, "pollingLabel", form.solanaBridgePollingLabel);
  put(solanaBridge, "sourceHashLabel", form.solanaBridgeSourceHashLabel);
  put(solanaBridge, "destHashLabel", form.solanaBridgeDestHashLabel);
  put(solanaBridge, "successTitle", form.solanaBridgeSuccessTitle);
  put(solanaBridge, "successBody", form.solanaBridgeSuccessBody);
  put(solanaBridge, "quoteFailedError", form.solanaBridgeQuoteFailedError);
  put(solanaBridge, "submitFailedError", form.solanaBridgeSubmitFailedError);
  put(solanaBridge, "timeoutError", form.solanaBridgeTimeoutError);
  put(
    solanaBridge,
    "insufficientBalanceError",
    form.solanaBridgeInsufficientBalanceError,
  );
  put(solanaBridge, "invalidAmountError", form.solanaBridgeInvalidAmountError);
  put(solanaBridge, "noDestinationError", form.solanaBridgeNoDestinationError);
  put(
    solanaBridge,
    "viewOnExplorerLabel",
    form.solanaBridgeViewOnExplorerLabel,
  );
  put(solanaBridge, "doneLabel", form.solanaBridgeDoneLabel);
  if (Object.keys(solanaBridge).length > 0) copy.solanaBridge = solanaBridge;

  const relayerSubmit: Record<string, string> = {};
  put(relayerSubmit, "finalFeeNotice", form.relayerSubmitFinalFeeNotice);
  put(relayerSubmit, "signingMessage", form.relayerSubmitSigningMessage);
  put(relayerSubmit, "submittedMessage", form.relayerSubmitSubmittedMessage);
  put(relayerSubmit, "waitingMessage", form.relayerSubmitWaitingMessage);
  if (Object.keys(relayerSubmit).length > 0) copy.relayerSubmit = relayerSubmit;

  const grantKitScopeTerms: Record<string, string> = {};
  put(
    grantKitScopeTerms,
    "erc20TransferKindLabel",
    form.grantKitScopeTermsErc20TransferKindLabel,
  );
  put(
    grantKitScopeTerms,
    "erc20StreamingKindLabel",
    form.grantKitScopeTermsErc20StreamingKindLabel,
  );
  put(
    grantKitScopeTerms,
    "nativeTransferKindLabel",
    form.grantKitScopeTermsNativeTransferKindLabel,
  );
  put(
    grantKitScopeTerms,
    "nativeStreamingKindLabel",
    form.grantKitScopeTermsNativeStreamingKindLabel,
  );
  put(
    grantKitScopeTerms,
    "nativePeriodTransferKindLabel",
    form.grantKitScopeTermsNativePeriodTransferKindLabel,
  );
  put(
    grantKitScopeTerms,
    "erc721TransferKindLabel",
    form.grantKitScopeTermsErc721TransferKindLabel,
  );
  put(
    grantKitScopeTerms,
    "ownershipTransferKindLabel",
    form.grantKitScopeTermsOwnershipTransferKindLabel,
  );
  put(
    grantKitScopeTerms,
    "functionCallKindLabel",
    form.grantKitScopeTermsFunctionCallKindLabel,
  );
  put(grantKitScopeTerms, "tokenLabel", form.grantKitScopeTermsTokenLabel);
  put(
    grantKitScopeTerms,
    "maxAmountLabel",
    form.grantKitScopeTermsMaxAmountLabel,
  );
  put(
    grantKitScopeTerms,
    "streamDurationLabel",
    form.grantKitScopeTermsStreamDurationLabel,
  );
  put(
    grantKitScopeTerms,
    "amountPerPeriodLabel",
    form.grantKitScopeTermsAmountPerPeriodLabel,
  );
  put(
    grantKitScopeTerms,
    "resetPeriodLabel",
    form.grantKitScopeTermsResetPeriodLabel,
  );
  put(grantKitScopeTerms, "startsLabel", form.grantKitScopeTermsStartsLabel);
  put(
    grantKitScopeTerms,
    "nftContractLabel",
    form.grantKitScopeTermsNftContractLabel,
  );
  put(grantKitScopeTerms, "tokenIdLabel", form.grantKitScopeTermsTokenIdLabel);
  put(
    grantKitScopeTerms,
    "contractLabel",
    form.grantKitScopeTermsContractLabel,
  );
  put(
    grantKitScopeTerms,
    "newOwnerLabel",
    form.grantKitScopeTermsNewOwnerLabel,
  );
  put(
    grantKitScopeTerms,
    "newOwnerAnyLabel",
    form.grantKitScopeTermsNewOwnerAnyLabel,
  );
  put(
    grantKitScopeTerms,
    "allowedContractsLabel",
    form.grantKitScopeTermsAllowedContractsLabel,
  );
  put(
    grantKitScopeTerms,
    "allowedFunctionsLabel",
    form.grantKitScopeTermsAllowedFunctionsLabel,
  );
  put(
    grantKitScopeTerms,
    "maxValueLabel",
    form.grantKitScopeTermsMaxValueLabel,
  );
  put(
    grantKitScopeTerms,
    "pinnedParametersLabel",
    form.grantKitScopeTermsPinnedParametersLabel,
  );
  if (Object.keys(grantKitScopeTerms).length > 0) {
    copy.grantKitScopeTerms = grantKitScopeTerms;
  }

  const grantLiFiSwapPermission: Record<string, string> = {};
  put(grantLiFiSwapPermission, "title", form.grantLiFiSwapPermissionTitle);
  put(grantLiFiSwapPermission, "body", form.grantLiFiSwapPermissionBody);
  put(
    grantLiFiSwapPermission,
    "quoteNote",
    form.grantLiFiSwapPermissionQuoteNote,
  );
  put(
    grantLiFiSwapPermission,
    "permissionKindLabel",
    form.grantLiFiSwapPermissionPermissionKindLabel,
  );
  put(
    grantLiFiSwapPermission,
    "amountLabel",
    form.grantLiFiSwapPermissionAmountLabel,
  );
  put(
    grantLiFiSwapPermission,
    "transferWindowLabel",
    form.grantLiFiSwapPermissionTransferWindowLabel,
  );
  put(
    grantLiFiSwapPermission,
    "endLabel",
    form.grantLiFiSwapPermissionEndLabel,
  );
  put(
    grantLiFiSwapPermission,
    "viewOnExplorerLabel",
    form.grantLiFiSwapPermissionViewOnExplorerLabel,
  );
  put(
    grantLiFiSwapPermission,
    "hostLabel",
    form.grantLiFiSwapPermissionHostLabel,
  );
  put(grantLiFiSwapPermission, "toLabel", form.grantLiFiSwapPermissionToLabel);
  put(
    grantLiFiSwapPermission,
    "chainLabel",
    form.grantLiFiSwapPermissionChainLabel,
  );
  put(
    grantLiFiSwapPermission,
    "permissionTypeLabel",
    form.grantLiFiSwapPermissionPermissionTypeLabel,
  );
  put(
    grantLiFiSwapPermission,
    "tokenLabel",
    form.grantLiFiSwapPermissionTokenLabel,
  );
  put(
    grantLiFiSwapPermission,
    "periodAmountLabel",
    form.grantLiFiSwapPermissionPeriodAmountLabel,
  );
  put(
    grantLiFiSwapPermission,
    "periodAmountPlaceholder",
    form.grantLiFiSwapPermissionPeriodAmountPlaceholder,
  );
  put(
    grantLiFiSwapPermission,
    "periodDurationLabel",
    form.grantLiFiSwapPermissionPeriodDurationLabel,
  );
  put(
    grantLiFiSwapPermission,
    "periodDurationPlaceholder",
    form.grantLiFiSwapPermissionPeriodDurationPlaceholder,
  );
  put(
    grantLiFiSwapPermission,
    "periodDurationHint",
    form.grantLiFiSwapPermissionPeriodDurationHint,
  );
  put(
    grantLiFiSwapPermission,
    "startLabel",
    form.grantLiFiSwapPermissionStartLabel,
  );
  put(
    grantLiFiSwapPermission,
    "slippageLabel",
    form.grantLiFiSwapPermissionSlippageLabel,
  );
  put(
    grantLiFiSwapPermission,
    "slippageHint",
    form.grantLiFiSwapPermissionSlippageHint,
  );
  put(
    grantLiFiSwapPermission,
    "lifiDiamondLabel",
    form.grantLiFiSwapPermissionLifiDiamondLabel,
  );
  put(
    grantLiFiSwapPermission,
    "quoteSignerLabel",
    form.grantLiFiSwapPermissionQuoteSignerLabel,
  );
  put(
    grantLiFiSwapPermission,
    "outputAssetLabel",
    form.grantLiFiSwapPermissionOutputAssetLabel,
  );
  put(
    grantLiFiSwapPermission,
    "outputRecipientLabel",
    form.grantLiFiSwapPermissionOutputRecipientLabel,
  );
  put(
    grantLiFiSwapPermission,
    "destinationChainLabel",
    form.grantLiFiSwapPermissionDestinationChainLabel,
  );
  put(
    grantLiFiSwapPermission,
    "memoLabel",
    form.grantLiFiSwapPermissionMemoLabel,
  );
  put(
    grantLiFiSwapPermission,
    "memoPlaceholder",
    form.grantLiFiSwapPermissionMemoPlaceholder,
  );
  put(
    grantLiFiSwapPermission,
    "invalidAmountError",
    form.grantLiFiSwapPermissionInvalidAmountError,
  );
  put(
    grantLiFiSwapPermission,
    "invalidDurationError",
    form.grantLiFiSwapPermissionInvalidDurationError,
  );
  put(
    grantLiFiSwapPermission,
    "invalidSlippageError",
    form.grantLiFiSwapPermissionInvalidSlippageError,
  );
  put(
    grantLiFiSwapPermission,
    "rejectLabel",
    form.grantLiFiSwapPermissionRejectLabel,
  );
  put(
    grantLiFiSwapPermission,
    "nextLabel",
    form.grantLiFiSwapPermissionNextLabel,
  );
  put(
    grantLiFiSwapPermission,
    "grantLabel",
    form.grantLiFiSwapPermissionGrantLabel,
  );
  if (Object.keys(grantLiFiSwapPermission).length > 0) {
    copy.grantLiFiSwapPermission = grantLiFiSwapPermission;
  }

  const grantLiFiApprovePermission: Record<string, string> = {};
  put(
    grantLiFiApprovePermission,
    "title",
    form.grantLiFiApprovePermissionTitle,
  );
  put(grantLiFiApprovePermission, "body", form.grantLiFiApprovePermissionBody);
  put(
    grantLiFiApprovePermission,
    "permissionKindLabel",
    form.grantLiFiApprovePermissionPermissionKindLabel,
  );
  put(
    grantLiFiApprovePermission,
    "viewOnExplorerLabel",
    form.grantLiFiApprovePermissionViewOnExplorerLabel,
  );
  put(
    grantLiFiApprovePermission,
    "hostLabel",
    form.grantLiFiApprovePermissionHostLabel,
  );
  put(
    grantLiFiApprovePermission,
    "toLabel",
    form.grantLiFiApprovePermissionToLabel,
  );
  put(
    grantLiFiApprovePermission,
    "chainLabel",
    form.grantLiFiApprovePermissionChainLabel,
  );
  put(
    grantLiFiApprovePermission,
    "permissionTypeLabel",
    form.grantLiFiApprovePermissionPermissionTypeLabel,
  );
  put(
    grantLiFiApprovePermission,
    "tokenLabel",
    form.grantLiFiApprovePermissionTokenLabel,
  );
  put(
    grantLiFiApprovePermission,
    "spenderLabel",
    form.grantLiFiApprovePermissionSpenderLabel,
  );
  put(
    grantLiFiApprovePermission,
    "memoLabel",
    form.grantLiFiApprovePermissionMemoLabel,
  );
  put(
    grantLiFiApprovePermission,
    "memoPlaceholder",
    form.grantLiFiApprovePermissionMemoPlaceholder,
  );
  put(
    grantLiFiApprovePermission,
    "rejectLabel",
    form.grantLiFiApprovePermissionRejectLabel,
  );
  put(
    grantLiFiApprovePermission,
    "nextLabel",
    form.grantLiFiApprovePermissionNextLabel,
  );
  put(
    grantLiFiApprovePermission,
    "grantLabel",
    form.grantLiFiApprovePermissionGrantLabel,
  );
  if (Object.keys(grantLiFiApprovePermission).length > 0) {
    copy.grantLiFiApprovePermission = grantLiFiApprovePermission;
  }

  const exportPrivateKey: Record<string, string> = {};
  put(exportPrivateKey, "title", form.exportPrivateKeyTitle);
  put(exportPrivateKey, "continueLabel", form.exportPrivateKeyContinue);
  put(exportPrivateKey, "cancelLabel", form.exportPrivateKeyCancel);
  put(exportPrivateKey, "closeLabel", form.exportPrivateKeyCloseLabel);
  put(exportPrivateKey, "cancelledError", form.exportPrivateKeyCancelledError);
  put(exportPrivateKey, "failedError", form.exportPrivateKeyFailedError);
  if (Object.keys(exportPrivateKey).length > 0) {
    copy.exportPrivateKey = exportPrivateKey;
  }

  const importPrivateKey: Record<string, string> = {};
  put(importPrivateKey, "title", form.importPrivateKeyTitle);
  put(importPrivateKey, "body", form.importPrivateKeyBody);
  put(importPrivateKey, "continueLabel", form.importPrivateKeyContinue);
  put(importPrivateKey, "cancelLabel", form.importPrivateKeyCancel);
  put(importPrivateKey, "closeLabel", form.importPrivateKeyCloseLabel);
  put(importPrivateKey, "importingBody", form.importPrivateKeyImportingBody);
  put(importPrivateKey, "cancelledError", form.importPrivateKeyCancelledError);
  put(
    importPrivateKey,
    "invalidKeyError",
    form.importPrivateKeyInvalidKeyError,
  );
  put(importPrivateKey, "failedError", form.importPrivateKeyFailedError);
  if (Object.keys(importPrivateKey).length > 0) {
    copy.importPrivateKey = importPrivateKey;
  }

  const advancedOptions: Record<string, string> = {};
  put(advancedOptions, "title", form.advancedOptionsTitle);
  put(advancedOptions, "menuLabel", form.advancedOptionsMenuLabel);
  put(advancedOptions, "body", form.advancedOptionsBody);
  put(
    advancedOptions,
    "changeAccountLabel",
    form.advancedOptionsChangeAccountLabel,
  );
  put(advancedOptions, "onboardingLabel", form.advancedOptionsOnboardingLabel);
  put(advancedOptions, "exportLabel", form.advancedOptionsExportLabel);
  put(advancedOptions, "importLabel", form.advancedOptionsImportLabel);
  put(advancedOptions, "closeLabel", form.advancedOptionsCloseLabel);
  if (Object.keys(advancedOptions).length > 0) {
    copy.advancedOptions = advancedOptions;
  }

  const bitcoin: Record<string, string> = {};
  put(bitcoin, "assetName", form.bitcoinAssetName);
  put(bitcoin, "assetSymbol", form.bitcoinAssetSymbol);
  put(bitcoin, "loadingBody", form.bitcoinLoadingBody);
  put(bitcoin, "loadFailedError", form.bitcoinLoadFailedError);
  put(bitcoin, "recipientPlaceholder", form.bitcoinRecipientPlaceholder);
  put(bitcoin, "invalidAddressError", form.bitcoinInvalidAddressError);
  put(bitcoin, "unconfirmedLabel", form.bitcoinUnconfirmedLabel);
  if (Object.keys(bitcoin).length > 0) {
    copy.bitcoin = bitcoin;
  }

  const solana: Record<string, string> = {};
  put(solana, "assetName", form.solanaAssetName);
  put(solana, "assetSymbol", form.solanaAssetSymbol);
  put(solana, "loadingBody", form.solanaLoadingBody);
  put(solana, "loadFailedError", form.solanaLoadFailedError);
  put(solana, "recipientPlaceholder", form.solanaRecipientPlaceholder);
  put(solana, "invalidAddressError", form.solanaInvalidAddressError);
  put(solana, "receiveTokenNote", form.solanaReceiveTokenNote);
  put(solana, "addAssetTitle", form.solanaAddAssetTitle);
  put(solana, "addAssetBody", form.solanaAddAssetBody);
  put(solana, "addAssetRentWarning", form.solanaAddAssetRentWarning);
  put(solana, "mintAddressLabel", form.solanaMintAddressLabel);
  put(solana, "mintAddressPlaceholder", form.solanaMintAddressPlaceholder);
  put(solana, "invalidMintError", form.solanaInvalidMintError);
  put(solana, "addAssetCancelLabel", form.solanaAddAssetCancelLabel);
  put(solana, "addAssetSubmitLabel", form.solanaAddAssetSubmitLabel);
  put(solana, "addAssetBusyLabel", form.solanaAddAssetBusyLabel);
  put(solana, "addAssetFailedError", form.solanaAddAssetFailedError);
  put(
    solana,
    "addAssetInsufficientSolError",
    form.solanaAddAssetInsufficientSolError,
  );
  put(solana, "sendSplTitle", form.solanaSendSplTitle);
  put(
    solana,
    "createRecipientAtaWarning",
    form.solanaCreateRecipientAtaWarning,
  );
  put(
    solana,
    "insufficientSolForAtaError",
    form.solanaInsufficientSolForAtaError,
  );
  put(solana, "removeAssetLabel", form.solanaRemoveAssetLabel);
  put(solana, "closeAtaLabel", form.solanaCloseAtaLabel);
  put(solana, "closeAtaBusyLabel", form.solanaCloseAtaBusyLabel);
  put(solana, "closeAtaBody", form.solanaCloseAtaBody);
  put(solana, "closeAtaMustEmptyError", form.solanaCloseAtaMustEmptyError);
  put(solana, "closeAtaFailedError", form.solanaCloseAtaFailedError);
  put(solana, "stopTrackingLabel", form.solanaStopTrackingLabel);
  put(solana, "stopTrackingBody", form.solanaStopTrackingBody);
  put(solana, "sendMaxLabel", form.solanaSendMaxLabel);
  put(solana, "sendRecipientRentError", form.solanaSendRecipientRentError);
  put(solana, "sendSenderRentError", form.solanaSendSenderRentError);
  put(
    solana,
    "sendRequirementsLoadError",
    form.solanaSendRequirementsLoadError,
  );
  put(solana, "senderRentReserveError", form.solanaSenderRentReserveError);
  if (Object.keys(solana).length > 0) {
    copy.solana = solana;
  }

  return copy;
}

function destinationUrlFromForm(form: IStyleFormState): string | null {
  const destinationUrl = form.destinationUrl.trim();
  return destinationUrl.length > 0 ? destinationUrl : null;
}

/** Feature toggles and allowed chains only. */
export function buildFeaturesConfigurePayload(
  form: IStyleFormState,
): Record<string, unknown> {
  return { features: buildFeaturesObject(form) };
}

/** Basic tab identity, webhook URL, and features (no theme or modal copy). */
export function buildBasicConfigurePayload(
  form: IStyleFormState,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    features: buildFeaturesObject(form),
    destinationUrl: destinationUrlFromForm(form),
  };
  const identityCopy = buildBasicIdentityCopy(form);
  if (Object.keys(identityCopy).length > 0) {
    payload.copy = identityCopy;
  }
  return payload;
}

/** Style tab colors, radius, font, and dark mode. */
export function buildThemeConfigurePayload(
  form: IStyleFormState,
): Record<string, unknown> {
  const theme = buildThemeObject(form);
  const payload: Record<string, unknown> = { dark: form.dark };
  if (Object.keys(theme).length > 0) {
    payload.theme = theme;
  }
  return payload;
}

/** Text tab modal copy only (excludes productName, tagline, logoUrl). */
export function buildCopyConfigurePayload(
  form: IStyleFormState,
): Record<string, unknown> {
  const copy = buildNestedCopyFromForm(form);
  if (Object.keys(copy).length === 0) {
    return {};
  }
  return { copy };
}

export type ConfigurePayloadSection =
  "features" | "basic" | "theme" | "copy" | "all";

/** Build a section-scoped or full `configure` RPC payload. */
export function buildConfigurePayloadForSection(
  form: IStyleFormState,
  section: ConfigurePayloadSection,
): Record<string, unknown> {
  switch (section) {
    case "features":
      return buildFeaturesConfigurePayload(form);
    case "basic":
      return buildBasicConfigurePayload(form);
    case "theme":
      return buildThemeConfigurePayload(form);
    case "copy":
      return buildCopyConfigurePayload(form);
    case "all":
      return buildConfigurePayload(form);
  }
}

/** Build a full `configure` RPC payload from the flat form (omit empty theme/copy keys). */
export function buildConfigurePayload(
  form: IStyleFormState,
): Record<string, unknown> {
  const theme = buildThemeObject(form);
  const identityCopy = buildBasicIdentityCopy(form);
  const nestedCopy = buildNestedCopyFromForm(form);
  const copy = { ...identityCopy, ...nestedCopy };

  const payload: Record<string, unknown> = { dark: form.dark };
  if (Object.keys(theme).length > 0) payload.theme = theme;
  if (Object.keys(copy).length > 0) payload.copy = copy;
  payload.features = buildFeaturesObject(form);
  payload.destinationUrl = destinationUrlFromForm(form);
  return payload;
}
