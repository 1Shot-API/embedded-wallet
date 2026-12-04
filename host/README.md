# Test Host Layer

Local Host Layer for exercising Host ↔ Branding communication against this repo’s wallet (served at domain root).

Adapted from OWS [`examples/host`](https://github.com/1Shot-API/open-wallet/tree/main/examples/host), plus a **Style** panel that calls `proxy.rpc("configure", options)`.

## Run

From the repo root (after `npm install`):

```bash
# Terminal 1 — Branding Layer (prefer ngrok for passkeys)
npm run dev

# Terminal 2 — this host
npm run dev:host
```

Open the printed host URL (`https://localhost:5173` once certificates are set up, see below; `http://localhost:5173` without them). The iframe URL comes from:

1. `WALLET_IFRAME_URL` if set
2. else `https://{NGROK_DOMAIN}/` when `NGROK_DOMAIN` is set in root `.env`
3. else `http://localhost:5174/`

## HTTPS (passkeys)

Passkeys need every page above the wallet iframe to be HTTPS, so serve this host over HTTPS whenever you test account creation, login or signing. `http://localhost` is not a safe substitute: browsers treat it as trusted for some passkey operations but not all, so the wallet loads and then fails at the passkey step with an error that does not mention HTTPS.

Create a locally trusted certificate with [mkcert](https://github.com/FiloSottile/mkcert):

```bash
mkcert -install
mkcert -cert-file host/certs/dev-cert.pem \
  -key-file host/certs/dev-key.pem \
  localhost 127.0.0.1
```

Certs present under `host/certs/` enable HTTPS automatically; or set `HOST_HTTPS=1`. `HOST_SSL_CERT` and `HOST_SSL_KEY` point at a certificate and key kept elsewhere.

The wallet iframe must be HTTPS too: run `npm run dev` (ngrok) for the Branding Layer, not `dev:local`.

**Using this as a reference for your own app:** the HTTPS wiring is small. [`wallet-url.mjs`](wallet-url.mjs) (`resolveHttpsOptions`) reads the certificate and key, and [`vite.config.mjs`](vite.config.mjs) passes them to Vite's `server.https`. Other dev servers have an equivalent option; an HTTPS tunnel in front of your dev server works as well.
