# embedded-wallet

1Shot API's free, permissionless embedded wallet for Ethereum, Solana, and Bitcoin. One passkey unlocks an EVM account, a Solana address, and a native SegWit Bitcoin address. The same wallet handles passkey verification and OID4 credentials for shared KYC or other verifiable credential usercases.

This repo is the **OWS Branding Layer** for the 1Shot Wallet — a frontend-only static app (React + Vite + Tailwind + shadcn/ui) hosted at `wallet.1shotapi.com`.

> Use of 1Shot-hosted public infrastructure is subject to the [Public Infrastructure Terms](https://1shotapi.com/legal/public-infrastructure-terms) and [Acceptable Use Policy](https://1shotapi.com/legal/acceptable-use-policy). By accessing or using those hosted services, you agree to those terms.

```
Host Layer (integrator dapp)
  └── This app /            Branding Layer (@1shotapi/ows-wallet-utils)
        └── /signer/        Signing Layer (@1shotapi/ows-signer)

Safari create (first-party): /create/  → embeds Branding + createAccount RPC
```

The `/create/` page loads the branding iframe with an internal query flag
`createHost=1` so the embed shows a stable passkey-create shell instead of the
login/create onboarding panel. The flag has no effect unless the branding app
runs inside an iframe. Integrator hosts should not set this flag; it is only
for the first-party `/create/` host page.

Before shipping `/create/` changes: run `npm test` (at least
`test/wallet/createHostEmbed.test.ts`), verify `/create/` without `handoff` shows
an error with no skeleton, smoke-test Safari/popup handoff end-to-end, and
confirm top-level `/?createHost=1` still shows normal onboarding.

## One passkey for Ethereum, Solana, and Bitcoin

One passkey session derives the EVM account, the Solana address, and a native SegWit Bitcoin address. Hosts embed one iframe (`https://wallet.1shotapi.com/`). EVM uses EIP-1193 through `OWSProxy`. Solana and Bitcoin are namespaces on that session (`wallet.solana`, `wallet.bitcoin`).

| Chain   | Networks                                | In the wallet                                                                                                                                                   | Host API                                                                                                 |
| ------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| EVM     | Arc, Ethereum, Base, and their testnets | Balances, send, Circle USDC onramp, CCTP, and EIP-7710 delegations. The 1Shot Relayer sponsors these transactions.                                              | EIP-1193 via `OWSProxy`                                                                                  |
| Solana  | Mainnet and Devnet                      | SOL and SPL balances and sends, associated-token-account create and close, and USDC arriving through CCTP. Transactions submit through the wallet's Solana RPC. | `getAccountAddress`, `signMessage`, `signTransaction`, `signAndSendTransaction`, and Sign In With Solana |
| Bitcoin | Mainnet and Testnet                     | Balance and send from one static native SegWit address. Sends run in the wallet UI.                                                                             | `bitcoin.getAccountAddresses` (BIP-122, intention `payment`)                                             |

## Stack

| Path         | Content                                                                                                                                                    |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`          | React Branding Layer (Vite bundle)                                                                                                                         |
| `/signer/`   | Static `@1shotapi/ows-signer` ES modules                                                                                                                   |
| `/create/`   | First-party Host page for Safari passkey create                                                                                                            |
| `extension/` | MV3 Chrome/Firefox extension (MetaMask-style host). **Shelved:** the wallet refuses extension embedders — see [`extension/README.md`](extension/README.md) |

Production deliverable: a static **nginx** Docker image (no server-side runtime).

`/assets/` never SPA-fallbacks (missing files return **404**). That prevents CDNs from caching `index.html` under a hashed `.js`/`.css` URL, which Firefox surfaces as `NS_ERROR_CORRUPTED_CONTENT`. After a bad cache, purge Cloudflare for `wallet.1shotapi.com/assets/*` (or the whole zone) — redeploying alone will not clear poisoned entries until `max-age` expires.

## Setup

```bash
npm install
cp .env.example .env  # set NGROK_AUTHTOKEN (and optional NGROK_DOMAIN)
```

Fiat onramp uses Circle AppKit (`Buy` in Asset Details, or host RPC `onramp`).
Sessions are minted by the Relayer (`POST /wallet/onramp`); the kit key never
ships in this SPA. When the Branding Layer is nested in a Host iframe, Buy uses
AppKit `openWindow` (popup) automatically — Transak’s frame-ancestors cannot
authorize arbitrary host origins. Top-level Branding uses an inline iframe.
Override either way for local/ngrok CSP testing:

```js
localStorage.setItem("circlePopup", "true"); // force popup
localStorage.setItem("circlePopup", "false"); // force iframe
```

## Develop

```bash
npm run dev           # Branding Layer + ngrok HTTPS tunnel
npm run dev:local     # Branding Layer, local HTTP only
npm run dev:host      # Test Host Layer (configure knobs + EIP-1193)
npm run dev:extension # Browser extension (side panel + EIP-1193 shim)
```

| Service              | Local URL                     |
| -------------------- | ----------------------------- |
| Branding (`/`)       | http://localhost:5174/        |
| Signing (`/signer/`) | http://localhost:5174/signer/ |
| Create (`/create/`)  | http://localhost:5174/create/ |
| Test host            | http://localhost:5173         |

**Passkeys need HTTPS on every layer, including locally.** Browsers treat `http://localhost` as trusted for some passkey operations but not all of them, so a plain-HTTP setup can load and look fine and then fail at account creation or login. The error shown in the wallet does not mention HTTPS.

For any passkey flow:

- **Wallet:** run `npm run dev` and use the printed ngrok HTTPS URL as the host iframe source (`NGROK_DOMAIN` in `.env` is picked up by `dev:host`).
- **Host:** serve the page that embeds the wallet over HTTPS as well. See [host/README.md](host/README.md#https-passkeys) for the mkcert setup the test host uses.

The `http://localhost` URLs above are fine for layout and styling work that never reaches a passkey prompt.

By default Vite uses published `@1shotapi/ows-*` from `node_modules`. Unreleased ceremony UX (bottom sheet) lives in sibling `../prf-wallet` until `@1shotapi/ows-signer` / `ows-signer-utils` are published — then bump those versions in `package.json` and run `npm install`. For local testing before publish: run `npm run build` in `prf-wallet` (at least `packages/ows-signer-utils`), set `OWS_LOCAL_PACKAGES=1` in `.env`, and restart `npm run dev`. Vite aliases `@1shotapi/ows-signer-utils` from the sibling build and **pins** `@1shotapi/ows-types` / `ows-wallet-utils` to this repo’s `node_modules` (otherwise Node resolves types from `../prf-wallet` and the app fails to boot). Vite warns if the flag is set but sibling `dist/` is missing (falls back to npm). `tsconfig.json` resolves `@1shotapi/ows-signer-utils` from sibling `dist/` when present. Firefox often breaks on `/@fs/C:` module URLs — prefer Chrome for ngrok.

Style testing: use the **Style (configure RPC)** panel on the test host (`host/`), not in-wallet debug UI. See [host/README.md](host/README.md).

## Host integration

Production iframe URL: **`https://wallet.1shotapi.com/`**

Your page must be served over HTTPS, in local development too: on `http://localhost` the wallet loads but account creation fails at the passkey step. The test host in [`host/`](host/README.md#https-passkeys) is a working example of a local HTTPS setup.

```bash
npm install @1shotapi/ows-provider
```

```typescript
import { OWSProxy } from "@1shotapi/ows-provider";

const proxy = await OWSProxy.create(container, "https://wallet.1shotapi.com/");

await proxy.rpc("configure", {
  copy: { productName: "Acme Wallet", tagline: "Powered by 1Shot" },
  theme: { primary: "oklch(0.45 0.18 250)" },
});

proxy.showWallet();
```

Solana and Bitcoin use the same iframe after the session is unlocked. Call `wallet.solana` (`getAccountAddress`, `signMessage`, `signTransaction`, `signAndSendTransaction`, Sign In With Solana) and `wallet.bitcoin.getAccountAddresses`.

### Analytics (`proxy.analytics`)

The Branding Layer publishes product events over Postmate (`ows:analytics`). OWS types only the base fields (`eventId`, `timestamp`, `hostDomain`, `name`); this wallet adds rich fields. Hosts receive the **full** object:

```typescript
proxy.analytics.on((event) => {
  // switch (event.name) { case "PersonalSign": ... }
  console.info("wallet analytics", event);
});
```

| `name`                                                              | When            | Notable fields                                                        |
| ------------------------------------------------------------------- | --------------- | --------------------------------------------------------------------- |
| `AccountCreated` / `AccountCreateFailed` / `AccountCreateCancelled` | Passkey create  | `accountAddress`, `errorCode`                                         |
| `PersonalSign` / `…Failed` / `…Cancelled`                           | EIP-191 sign    | `accountAddress`, `messageLength`, `durationMs`                       |
| `TypedSign` / `…Failed` / `…Cancelled`                              | EIP-712 sign    | `accountAddress`, `primaryType`, `durationMs`                         |
| `TransactionSubmitted` / `…Failed` / `…Cancelled`                   | Send / host tx  | `accountAddress`, `chainId`, `to`, `txHash`, `methodId`, `durationMs` |
| `CredentialIssued` / `…Failed` / `…Cancelled`                       | OID4VCI accept  | `issuerOrigin`, `durationMs`                                          |
| `CredentialPresented` / `…Failed` / `…Cancelled`                    | OID4VP present  | `verifierOrigin`, `durationMs`                                        |
| `DelegationCreated` / `…Failed` / `…Cancelled`                      | EIP-7715 grant  | `accountAddress`, `chainId`, `durationMs`                             |
| `DelegationCancelled` / `…Failed` / `DelegationCancelAborted`       | EIP-7715 revoke | `accountAddress`, `chainId`, `txHash`, `durationMs`                   |

The same rich payload is also POSTed fire-and-forget to the 1Shot relayer
`POST /wallet/product-events`. The local Host playground (`host/`) shows a live
Analytics panel fed by `proxy.analytics.on` — filter by `name` to inspect
outcomes while testing.

### `configure` (custom RPC)

Additive merge of theme CSS variables, copy, feature flags, and optional
`destinationUrl` (status webhooks from the
[1Shot Relayer](https://1shotapi.com/docs/relayer/get-started/overview)).
Safe to call repeatedly. Schema is Zod-strict (unknown keys rejected). Full field
list: [1shot-wallet skill](https://github.com/1Shot-API/skills/blob/main/1shot-wallet/SKILL.md).

When `destinationUrl` is set, the wallet asks the 1Shot Relayer to send
transaction status update webhooks to that URL.

### Agent skill

Integrators / coding agents (user-level install; `~/.claude/skills` is read by both Claude Code and Cursor):

```bash
npm run skills:install
# or: npx skills add 1Shot-API/skills/1shot-wallet -g -a claude-code -y
```

Source: [1Shot-API/skills/1shot-wallet](https://github.com/1Shot-API/skills/tree/main/1shot-wallet).

## Build

```bash
npm run build         # dist/ (branding + create/) + dist/signer
npm run preview       # preview production wallet build
```

## Docker

```bash
docker build -t oneshot-wallet .
docker run --rm -p 8080:80 oneshot-wallet
# open http://localhost:8080/ (plain HTTP: passkey flows need HTTPS in front)
# signer at http://localhost:8080/signer/
```

## Scripts

| Script              | Purpose                                                  |
| ------------------- | -------------------------------------------------------- |
| `dev` / `dev:local` | Dev server (± ngrok)                                     |
| `dev:host`          | Test Host Layer                                          |
| `build`             | Typecheck + Vite build + copy signer from `node_modules` |
| `clean`             | Remove `dist/`                                           |
| `lint`              | `tsc --noEmit`                                           |

## Refactor roadmap

See [roadmap.md](roadmap.md) (ShadCN + customization phases).

## Status

Functional Branding Layer for Ethereum, Solana, and Bitcoin (passkey unlock, EIP-1193, Solana signing, Bitcoin SegWit send, signing consent, recovery, credentials) with Phase 0–1 style foundations (`configure` + StyleProvider + shell). ShadCN UI migration in progress.
