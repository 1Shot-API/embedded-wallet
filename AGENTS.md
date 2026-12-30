# Agent instructions — 1Shot Embedded Wallet

Branding Layer for the 1Shot Wallet (`wallet.1shotapi.com`). Host → Branding → Signing; never embed `/signer/` from the Host.

## Compatibility policy (until further notice)

Prefer **clean code over backwards compatibility**. Do not add legacy redirects, `@deprecated` aliases, dual APIs, compatibility shims, or parallel code paths “just in case.” When a pattern is renamed or superseded, update all call sites in this repo (and docs/skills) to the new shape — breaking changes are expected and welcome during active development.

## Layout

| Path                                             | Content                                                                                                                                                                                                               |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                              | Branding Layer (React SPA)                                                                                                                                                                                            |
| `/signer/`                                       | Signing Layer (`@1shotapi/ows-signer`)                                                                                                                                                                                |
| `/create/`                                       | First-party Host for Safari passkey create (`createAccount` RPC)                                                                                                                                                      |
| `/mobile/`                                       | First-party Host PWA + WalletConnect (Inline OWSProxy ↔ Reown WalletKit)                                                                                                                                              |
| `extension/`                                     | MV3 Chrome/Firefox extension (side-panel Inline OWSProxy + MAIN-world EIP-1193 shim). **Shelved:** `HostOriginProvider` refuses extension embedders; do not loosen that without the redesign in `extension/README.md` |
| `src/lib/types/primitives/`                      | Wallet-local branded types (one file each)                                                                                                                                                                            |
| `src/lib/types/enum/`                            | Domain enums (`EAssetType`, `EWalletEventKind`, …)                                                                                                                                                                    |
| `src/lib/types/domain/`                          | Domain DTOs (e.g. `KnownAsset`, `TrackedAsset`, `WalletConfig`)                                                                                                                                                       |
| `src/lib/types/events/`                          | Domain event classes (one file each)                                                                                                                                                                                  |
| `src/lib/interfaces/{business,data,utils}/`      | Layer interfaces                                                                                                                                                                                                      |
| `src/lib/implementations/{business,data,utils}/` | Layer implementations (`CircleProvider` for AppKit onramp)                                                                                                                                                            |
| `src/assets/`                                    | Static media only (SVGs, images)                                                                                                                                                                                      |

Test Host Layer: `host/` (`npm run dev:host`). Browser extension: `extension/` (`npm run dev:extension`) — see [`extension/README.md`](extension/README.md). Branding / host config via Host RPC `configure`, not in-wallet debug knobs.

Fiat onramp: Asset Details **Buy** and host RPC `onramp({ chainId?, amount? })` open `OnrampView` (Circle AppKit). Sessions come from Relayer `POST /wallet/onramp` — never put the Circle kit key in this SPA. When Branding is nested in a Host iframe (`window.self !== window.top`), UI prefers `openWindow` (prefetch session, then a sync click) because Transak `frame-ancestors` cannot authorize arbitrary hosts. Top-level Branding uses `mountIframe`. Override with `localStorage.circlePopup = "true"|"false"`. Circle App Kit is the public npm package `@circle-fin/app-kit`.

CCTP bridge: Asset Details **Bridge** (native USDC with `useCCTPBridge`) and host RPC `bridge({ amount?, sourceChainId?, destinationChainId? })` open `CCTPBridge`. Source omit → session chain. Burns via `TokenMessengerV2.depositForBurnWithHook` + `cctp-forward` hook through the EIP-7710 relayer (same USDC fee as Send). Destination mint is Circle’s Forwarding Service — no dest-chain signature, no native gas, no BridgeKit.

### Signing Layer CSP

`/signer/` ships a locked-down CSP (`nginx.conf` in prod, `SIGNER_CSP` in `vite.config.ts` for dev; keep them identical). **Never add `frame-ancestors` to it.** Browsers evaluate `frame-ancestors` against the whole ancestor chain, so `'self'` blocks the signer whenever the wallet is embedded on a third-party Host (e.g. coinoperated.finance), which is the primary product. The property we actually want — only a same-origin Branding Layer may drive the signer — is enforced at runtime by `@1shotapi/ows-signer` (`isValidParentMessage`: source must be `window.parent`, must be nested, `event.origin` must equal the signer origin). A foreign page that frames `/signer/` gets an inert iframe.

### Form validation UX

Primary submit actions (e.g. Send in `TransferTokensModal`) stay **disabled until every required field is valid**. Do not leave the button enabled and only reject on click. Empty fields show no error text; invalid non-empty input shows inline errors; the CTA enables only when the whole form is ready.

### Passkey ceremony UI

Signing Layer WebAuthn (PRF via `OWSSigner`) shows Confirm/Cancel **inside the signer iframe**, then runs `credentials.get/create` from that Confirm click (required for mobile focus/activation). Copy is injected from `style.copy.passkeyPrompt` via `wrapSignerWithCeremonyCopy` (applied once after `OWSSigner.create`). Optional nested override: `withCeremonyUiReason` (e.g. wallet upgrade).

Branding `PasskeyPromptModal` + `withPasskeyPrompt` remain **only** for Branding-native WebAuthn that never enters Signing (e.g. Relayer `createRelayerAssertion` in `webauthnAuth.ts`).

### Host configuration (`configure`)

When adding or changing UI strings or host-tunable options:

1. **Zod is the source of truth.** Add/change fields in `src/style/configureSchemas.ts` (resolved `styleCopy*Schema` / `styleThemeSchema`, then the configure patch built via `.partial()`). Types such as `IStyleCopyTransferTokens` and `IStyleOptions` are `z.infer` aliases — do not re-declare parallel interfaces in `types.ts` or the RPC schema will drift and hosts will get `Invalid params`.
2. Update `DEFAULT_STYLE` in `src/style/defaults.ts` for every new required copy/theme key.
3. Expose the same keys in **both** WalletConfigurator playgrounds: `host/` in this repo and `app/playground/` in **1Shot-API-Website-New** (`styleForm.ts` + `WalletConfigurator.tsx`).
4. Optional top-level `destinationUrl` is a URL for transaction status update webhooks from the [1Shot Relayer](https://1shotapi.com/docs/relayer/get-started/overview).

### Domain layers (assets example)

- **Utils:** `IBlockchainProvider` / `AddressUtils` (from `@1shotapi/ows-wallet-utils`) / `SupportedChainsBlockchainProvider`, `IEventBus` / `EventBus`, `ITransactionUtils` / `TransactionUtils`, `IConfigProvider` / `ConfigProvider`, `IChainRepository` / `HardcodedChainRepository`
- **Data:** `IKnownAssetRepository`, `ITrackedAssetRepository`, `IOneshotRelayerRepository`, `IEVMRepository` (`src/lib`) and their implementations
- **Business:** services that orchestrate domain logic (add as needed)

### Injectable classes (constructor DI)

Prefer **direct constructor parameter properties** for injectable services/utils — not an `XXXOptions` bag. Call sites pass dependencies positionally; implementations use `this.chainRepository` (etc.), never `this.options.*`.

```ts
// Prefer
export class BridgeService implements IBridgeService {
  constructor(
    protected readonly chainRepository: IChainRepository,
    protected readonly knownAssetRepository: IKnownAssetRepository,
    protected readonly circleRepository: ICircleRepository,
    protected readonly transactionUtils: ITransactionUtils,
    protected readonly cctpUtils: ICCTPUtils,
    protected readonly blockchain: IBlockchainProvider,
  ) {}
}

// Avoid
export type BridgeServiceOptions = {
  chainRepository: IChainRepository; /* … */
};
export class BridgeService {
  constructor(private readonly options: BridgeServiceOptions) {}
}
```

Wire at the composition root (e.g. `WalletProvider`) with positional args: `new BridgeService(chainRepository, knownAssetRepository, …)`.

`IEVMRepository.broadcastRawTransaction` owns prepare + passkey sign + `eth_sendRawTransaction` for non-relayer / native sends. Host EIP-1193 sends go SignHelper → branding `approveAndSignTransaction` (ConfirmTransfer / SendTransaction consent) → `TransactionService` (relayer or EVM). In-wallet ERC-20 Send uses `TransferTokensModal` → `WalletProvider.sendTransaction` → relayer when `useRelayer`, else raw EVM; native Send always uses `IEVMRepository`. Host-driven sends do not show `SentTransactionModal` — the host surfaces the hash itself.

## Branded types

Prefer branded primitives from `@1shotapi/ows-types` when a shared type already exists. For **wallet-local** branded types (e.g. `TrackedAssetId`), put each brand in its **own file** under `src/lib/types/primitives/` (type alias + `make()` constructor, same pattern as `ows-types` primitives) — do not declare brands inline in DTO modules.

**Trust brands after construction.** Validate shape (`string` / `number` / `boolean`, regex, etc.) **before** wrapping with a branded constructor (`EVMAccountAddress(...)`, `makeTrackedAssetId(...)`, …). Once a value is branded, compare and pass it as that type — do **not** coerce with `String(...)`, `Number(...)`, or similar for identity checks (`===`) or Map/Set keys. Coercion hides type changes (e.g. id becoming a `number`) and creates runtime bugs that are hard to track down. Brand subtypes of `string`/`number` remain assignable to the underlying primitive where an API truly needs it (display, JSON fields typed as `string`).

## Agent Tooling (Claude Code + Cursor)

This repo is set up to work the same in Claude Code and Cursor. Keep it that way:

- **Instructions:** this file (`AGENTS.md`) is the single source of truth. Cursor reads it natively; `CLAUDE.md` just imports it (`@AGENTS.md`). Do not add `.cursorrules`, `.cursor/rules`, or Claude-only guidance elsewhere.
- **Project skills:** `.claude/skills/<name>/SKILL.md`. Claude Code reads this folder and Cursor also loads it for compatibility, so one copy serves both. Do not duplicate skills into `.cursor/skills/` or `.agents/skills/` (Cursor would load them twice). Current third-party project skill: `react-doctor` (`/doctor` triage workflow).
- **Hooks:** one script, `.claude/hooks/react-doctor.mjs`, runs React Doctor (`--scope changed`) after every file edit and feeds regressions back to the agent. It is registered twice — `.claude/settings.json` (`PostToolUse`) for Claude Code and `.cursor/hooks.json` (`postToolUse`) for Cursor. Edit the script once; keep both registrations pointing at it.
- **Claude Code permissions:** shared allow/deny rules in `.claude/settings.json` (e.g. `.env*`, deploy keys, and local certs are deny-listed). Personal overrides go in `.claude/settings.local.json` (gitignored).

### First-party 1Shot skills

Host / Branding integrator skills live in [1Shot-API/skills](https://github.com/1Shot-API/skills) — not in this repo, and not project-installed under `.claude/skills/`. Install them at user level:

```bash
npm run skills:install
# 1shot-wallet + ows-branding-layer + public-relayer → ~/.claude/skills
```

`~/.claude/skills` is read by both Claude Code and Cursor. (If you previously installed these into `~/.cursor/skills`, remove those copies to avoid duplicates in Cursor.)

When you change Host RPC (`configure`, `focusWallet`, `onramp`, `bridge`, …), EIP-1193 surface, or other integrator-facing behavior, update **`1shot-wallet`** in `1Shot-API/skills` in the same effort. When Branding Layer conventions change in ways that affect custom branding apps, also update **`ows-branding-layer`**.
