# reru dashboard — auth frontend + backend

Passwordless email-OTP auth for `dashboard.reru.io`: a Next.js frontend
(root) and a separate Node/Express backend in [`server/`](./server) on
port `4000`. The frontend runs on `3000`; the backend runs independently.

## How auth works

Both login and signup are the same two stages on one page:

1. **Email stage** — work email + Cloudflare Turnstile (+ Remember me on
   login). The button asks the backend to email a temporary sign-in
   link; Turnstile is verified server-side. The email travels
   JWE-encrypted (Adyen-style RSA-OAEP-256/A256GCM to the backend's
   public cert embedded in the frontend — static keypair, no cert
   request, as in the main reru site + goapi validator), so the
   plaintext address never appears in the request body.
2. **Sent stage** — “Almost there!”: resend (30s cooldown) or go back to
   fix the email. Opening the link continues authentication on the
   backend, which creates the account (`intent=signup`) or signs in
   (`intent=login`), sets the httpOnly `reru_session` cookie, and
   redirects back here signed in. For login, unknown emails get the
   same “sent” screen but no email is actually sent — the existence
   check is server-side only, so responses never reveal accounts.

On load, the page probes `GET /api/auth/me`; with an active session it
shows the signed-in state instead of the form. Google/GitHub buttons
remain simulations (no OAuth credentials configured yet).

Switching login ↔ signup happens in place on the same page — no
navigation or reload (URL synced via `history.replaceState`, so
`/login` and `/signup` stay shareable). The main site’s loading
animation plays once on first document load.

## Run everything (local dev)

Requires Node 22 LTS (see `.nvmrc`). Two terminals:

```bash
# Terminal 1 — databases (Postgres :5432 + Redis :6379, binaries in server/.tools)
cd server
npm install
npm run db:setup   # one-time download/build
npm run db:up

# Terminal 2 — backend API (port 4000)
cd server
cp .env.example .env
npm run dev

# Terminal 3 — frontend (port 3000)
cp .env.example .env.local   # NEXT_PUBLIC_TURNSTILE_SITE_KEY + NEXT_PUBLIC_API_URL
npm install
npm run dev
```

In backend dev mode (`NODE_ENV=development`, `ALLOW_DEV_OTP=true`), the
sign-in link is returned by the API and shown on the sent screen — no
mail server needed locally. Set real `SMTP_*` values in `server/.env` for
actual email delivery. See [`server/README.md`](./server/README.md) for
the endpoint contract.

## Design

Visual rules come from [md.md](./md.md), with these explicit overrides
for this surface: Inter (Archivo Narrow for field labels), Heming
wordmark + header replicated from the main site, no side borders on the
auth shell. Read `md.md` before changing UI.
