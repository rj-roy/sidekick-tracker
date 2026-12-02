# Sidekick Tracker — AI Agent Project Guide

This file is the single starting point for any AI agent working in this repository. It describes what the product is, how the three packages fit together, exactly where important behavior lives, how to run and verify changes, and which historical documents are trustworthy. Code is authoritative; this guide was written from the full source tree and re-checked against it.

---

## 0. Read this first

- Repository root: `/home/rj/Documents/projects/sidekick/sidekick-tracker`. Git remote: `https://github.com/rj-roy/sidekick-tracker.git`.
- Branch at time of writing: local `feat/settings` (same commit as `main` / `origin/main`, `8960ea9`). Remote branches: `origin/auth`, `origin/develop`, `origin/feature/tracking`, `origin/main`.
- There are **no automated tests** in any package. Verification means builds, typechecks, lint, and manual smoke tests.
- **Never read, print, commit, or modify `.env` files.** Use `.env.example` files for variable names only. Secrets are not in this document.
- Current worktree has uncommitted changes: `.gitignore`, this `AGENTS.md`, two `package-lock.json` files and `sidekick-server/.env.example`, plus local deletions of six root Markdown files (see §10). Do not revert or "restore" them as part of an unrelated task.
- Root `.gitignore:8-10` ignores all Markdown except `README.md` and `AGENTS.md`. New Markdown files other than those need `git add -f`.
- Authority order: **current code > `SECURITY-REVIEW.md` (threat model only, dated 2026-10-31) > `api.open.md` (tracking intent only) > everything else**. Historical docs contain stale paths, verbs, and cookie names.

---

## 1. What the product is

Sidekick Tracker (branded variously "Sidekick", "TrackMail", "SideKick Tracker") is a **Gmail email-open tracking system** made of three cooperating apps:

1. **`sidekick-server`** — Express 5 + MongoDB backend. Owns Google OAuth, encrypted Google tokens, opaque sessions with rotation/CSRF, tracked-email records, and open-event ingestion.
2. **`sidekick-web`** — Next.js 16 app. It is both the browser UI (dashboard, emails, settings, auth pages) and a **backend-for-frontend (BFF)** that signs and forwards extension/browser calls to the server, and serves public tracking pixels.
3. **`sidekick-extension`** — WXT/React MV3 Chrome extension for Gmail. Detects a compose window, asks the web BFF for a tracking pixel, injects a 1×1 image into the draft, detects send, and reports it back.

End-to-end value: an extension user signs in with Google, starts tracking a Gmail draft, the injected pixel URL is mailed to recipients, and when a recipient loads the image the event flows through the Next.js pixel route into MongoDB and shows up in the dashboard/emails list.

---

## 2. Repository map

```
sidekick-tracker/
├── AGENTS.md                     ← this guide
├── README.md                     ← broken stub pointing at deleted server-structure.md
├── api.open.md                   ← (deleted locally) open-tracking design spec
├── auth-requiremet.md            ← (deleted locally) original OAuth requirements
├── last.res.md                   ← (deleted locally) old recipient/duplicate-save session handoff
├── pixel-injector-plan.md        ← (deleted locally) abandoned generic pixel-injector plan
├── SECURITY-REVIEW.md            ← (deleted locally) threat model / remediation log
├── track.sidekick.md             ← (deleted locally) dated 2026-10-17 build/bug audit
├── sidekick-server/              ← Express API, MongoDB
│   └── src/{app,server}.ts, config/, database/, middleware/, modules/, jobs/, utils/
├── sidekick-web/                 ← Next.js UI + BFF
│   └── src/app/, components/, lib/, providers/, types/, ui/, utils/, proxy.ts
└── sidekick-extension/           ← WXT MV3 Gmail extension
    └── src/entrypoints/, components/, feature/, pages/, providers/, shared/, styles/
```

Generated/ignored directories to ignore when searching: `node_modules/`, `dist/`, `.next/`, `.output/`, `.wxt/`, `.env`.

---

## 3. Architecture and request flows

### 3.1 Trust boundaries

```
Gmail recipient ──GET /api/track/<token>.gif──▶ Next.js web (public proxy)
                                                   │ HMAC-signed, session-less
                                                   ▼
                                            Express /pixel/open/<token>

Browser (dashboard) ─────────────────────────▶ Next.js web BFF (/api/...)
Chrome extension ────────────────────────────▶ Next.js web BFF (/api/...)
                                                   │ HMAC-signed + cookies as headers
                                                   ▼
                                            Express /auth/*, /tracking/*

Express ──▶ MongoDB (users, google_accounts, sessions, tracked emails, opens)
Express ──▶ Google OAuth endpoints (token, userinfo, JWKS); Gmail API code is dormant
```

**Every** request to the Express API — health check, OAuth, pixel, unmatched routes — first passes the global HMAC gate `verifyClientReq` (`sidekick-server/src/app.ts:30`). "Public" means "no session/CSRF required", not "unsigned".

### 3.2 Sign-in flow

1. Browser or extension opens `GET /auth/google/login` on the web app (`sidekick-web/src/app/auth/google/login/route.ts:6`).
2. Web calls server `GET /auth/google/login` through `signedFetch`; server returns `{ url, states: { _ms__i, o_bh_h } }` (`sidekick-server/src/modules/auth/auth.controller.ts:21-37`). Server generates PKCE verifier/challenge, nonce, and encrypted state; it does not set cookies.
3. Web sets httpOnly cookies `_ms__i` (encrypted OAuth state) and `o_bh_h` (encrypted PKCE verifier + nonce), then redirects to Google (`login/route.ts:17-23`).
4. Google redirects to `GET /auth/google/callback?code=…&state=…`. Web reads the two cookies and POSTs `{paramsCode, paramsState, _ms__i, o_bh_h}` to server `POST /auth/google/callback` (`callback/route.ts:34-45`; server route `auth.routes.ts:21-25`).
5. Server decrypts and compares state, verifies PKCE + nonce, exchanges the authorization code, verifies Google's ID token via JWKS, upserts user and encrypted Google tokens, creates a session, and returns `{ user, sessionCookies: { OG_L, T_ls_ } }` (`auth.controller.ts:39-143`).
6. Web deletes the OAuth-state cookies, sets `OG_L` (session token) and `T_ls_` (CSRF token), and redirects to `/auth/success?user=<name>` (`callback/route.ts:47-79`).
7. Browser session state is resolved via `GET /api/auth/session/browser` → server `GET /auth/get/session`; extension uses `GET /api/auth/session/get`.

The session token itself is never stored in JS: it lives in httpOnly cookies and is forwarded as `x-session-token` / `x-csrf-token` headers by the server-side BFF.

### 3.3 Track-a-draft flow

1. Popup `TrackEmailCard` sends `GET_COMPOSE_STATE` to background, which forwards it to the active Gmail tab (`sidekick-extension/src/entrypoints/background/index.ts:27-38`).
2. Popup sends `TRACK_EMAIL`; background calls `trackActiveEmail()` (`src/feature/email-tracking/trackingService.ts:12-57`), which POSTs `{status:"draft"}` to web `/api/pixel/create`.
3. Web verifies extension headers, generates `trackingToken = randomBytes(32).base64url` (43 chars) and `messageId = crypto.randomUUID()`, and returns `{trackingToken, messageId, pixelUrl}` where `pixelUrl = ${CLIENT_BASE}/api/track/<token>.gif` (`sidekick-web/src/app/api/pixel/create/route.ts:30-40`). No DB row is created yet.
4. Background sends `INJECT_PIXEL` to the content script, which inserts an `<img data-sidekick-token="…">` at the end of the active Gmail editor. The background saves a draft record under `browser.storage.sync["trackedDrafts"]`.
5. Click/Send-keystroke is recorded; when the compose node containing the pixel disappears, `EMAIL_SENT` is sent to background, which calls web `/api/tracking/sent` → server `POST /tracking/sent`. Server hashes the token (SHA-256) and upserts a `tracked_emails` row with status `sent`. A `sent:<token>` marker in `browser.storage.session` prevents duplicate reports.

### 3.4 Open-event flow

1. Recipient's mail client requests `GET /api/track/<token>.gif` on the web app (`sidekick-web/src/app/api/track/[id]/route.ts:11-44`; `dynamic = "force-dynamic"`, `runtime = "nodejs"`).
2. Web strips `.gif`, validates `/^[A-Za-z0-9_-]{43}$/`, and calls `externalApiFetch("/pixel/open/<token>", ..., request)`. That helper signs a **session-less** request with `x-ts`, `x-nonce`, `x-sig` and forwards client UA/IP headers (`sidekick-web/src/lib/server/externalApiFetch.ts:14-44`).
3. Server rate-limits by IP (120/min), hashes the token, looks up the tracked email, inserts an `email_opens` document, and conditionally increments counters. It always returns a 1×1 transparent GIF with no-cache headers (`sidekick-server/src/modules/tracking/tracking.controller.ts:9-22,77-92`).
4. Web returns the upstream GIF bytes, or a hard-coded fallback GIF on any error. Invalid or unknown tokens also receive a GIF.
5. `openCount` is **not** incremented when the open occurs within `SELF_OPEN_GRACE_MS` (default 90,000 ms) of `sentAt`; those rows are stored with `isSelf: true` (`tracking.service.ts:29-63`).

---

## 4. Quick start

Prerequisites: Node.js ≥ 20.19 (MongoDB 7 driver requirement), npm, a local MongoDB (or Atlas URI), a Google OAuth client, and Google Chrome/Chromium for the extension.

```bash
cd /home/rj/Documents/projects/sidekick/sidekick-tracker

# Backend
cd sidekick-server && npm install
cp .env.example .env      # then fill in ALL required values (see §5.2)
npm run dev               # tsx watch src/server.ts, default http://localhost:5000

# Web BFF + UI (separate terminal)
cd sidekick-web && npm install
# create .env with API_BASE, CLIENT_BASE, INTERNAL_HMAC_SECRET, EXTENSION_ID (see §6.2)
npm run dev               # http://localhost:3000

# Extension (separate terminal)
cd sidekick-extension && npm install
npm run dev               # WXT dev build; load the generated chrome-mv3 output unpacked
```

Google OAuth redirect URI must match `GOOGLE_REDIRECT_URL` exactly. The extension opens `http://localhost:3000/auth/google/login` in a tab; cookies are set on the web app origin.

**Verification commands** (no tests exist):

```bash
npm --prefix sidekick-server run build       # tsc → dist/
npm --prefix sidekick-web run lint           # eslint (flat config)
npm --prefix sidekick-web run build          # next build
npm --prefix sidekick-extension run compile  # tsc --noEmit
npm --prefix sidekick-extension run build    # wxt build
```

Manual smoke tests: server `GET /api/health` (HMAC-signed only), web `/dashboard` unauthenticated → `/unauthorized`, Google sign-in, popup tracked-mail view, draft injection, send detection, pixel open → `email_opens` row.

---

## 5. `sidekick-server` (Express API)

### 5.1 Stack and scripts

- ESM TypeScript (`"type": "module"`), Express 5.2.1, MongoDB driver 7.6.0, Redis 4.7.1 with `rate-limit-redis` 6.0.1, `express-rate-limit` 8.7.0, and `cookie-parser` 1.4.7 (registered via `app.use(cookieParser())`, though no route reads cookies). `helmet` 8.3.0 and `cors` 2.8.6 are installed **but not used**.
- Scripts (`package.json:6-10`): `dev` = `tsx watch src/server.ts`, `build` = `tsc`, `start` = `node dist/server.js`.
- `tsconfig.json`: ES2022, NodeNext, strict, `noUncheckedIndexedAccess`, root `src`, out `dist`. ESM imports use `.js` extensions.

### 5.2 Configuration (`src/config/env.ts`)

Config validation runs at import time; missing/invalid values crash startup. Names only — never print values.

| Group | Variables (required unless noted) |
|---|---|
| General | `NODE_ENV`, `PORT` (optional, default 5000), `TRUST_PROXY` (optional; **must be > 0 if set**, so `.env.example`'s `TRUST_PROXY=0` is invalid) |
| Mongo | `MONGODB_URI`, `MONGODB_DB_NAME`, `USER_COLLECTION`, `TRACKED_EMAILS_COLL`, `OPEN_EMAIL_COLL`, `GOOGLE_ACCOUNTS_COLLECTION`, `SESSIONS_COLLECTION`, `REGISTERED_EXTENSION` (required in code, missing from `.env.example`, unused elsewhere) |
| Cookies | `RAW_COOKIE_NAME`, `STATE_COOKIE_NAME`, `VERIFIER_COOKIE_NAME`; production prefixes them with `__Host-` |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URL` (HTTPS required in production), `GOOGLE_AUTH_URL`, `GOOGLE_TOKEN_URL`, `GOOGLE_REVOKE_URL`, `GOOGLE_USERINFO_URL`, `GOOGLE_GMAIL_API_URL`, `GOOGLE_SCOPE`, `GOOGLE_TOKEN_REFRESH_THRESHOLD` (optional, default 300 s) |
| Session | `SESSION_SECRET` (≥32 chars, entropy ≥3), `TOKEN_ENCRYPTION_KEY` (base64 → 32 bytes), `SEC_TOKEN_ENCRYPTION_KEY` (**required, missing from `.env.example`**), `SESSION_EXPIRES_IN_SECONDS` (604800), `SESSION_ROTATION_INTERVAL_SECONDS` (86400; 0 disables), `SESSION_ROTATION_GRACE_SECONDS` (15), `REVOKE_ON_HIGH_RISK_ANOMALY` (true) |
| Signing | `SIGNED_HMAC_SECRET` (**required, missing from `.env.example`**); optional previous secret `INTERNAL_HMAC_SECRET_PREV` read directly in `verifyClientReq.ts:21`; optional `SELF_OPEN_GRACE_MS` (90000) |
| Origins/rate limit | `APP_ORIGINS` (comma-separated URLs), `CHROME_EXTENSION_ID` (required in production), `REDIS_URL` (optional; in-memory fallback) |
| Jobs (all disabled) | `EMAIL_POLL_INTERVAL_MS`, `TRACKING_CLEANUP_INTERVAL_MS`, `SESSION_CLEANUP_INTERVAL_MS`, `TRACKING_RETENTION_DAYS`, `SESSION_RETENTION_DAYS` |

`APP_ORIGINS` and `appExtensions` are parsed but no middleware currently consumes them. `.env.example` has additional problems: `GOOGLE_SCOPE` uses shell-style backslash continuations, and the working copy renames `TRACKED_EMAILS_COLL` to `pixel_injected_mails`; collection names are configurable, so do not hardcode `tracked_emails` in new code.

### 5.3 Bootstrap and middleware (`src/server.ts`, `src/app.ts`)

1. Import `env` (validation), connect MongoDB, `initializeIndexes()` (`server.ts:11-25`). `startJobs()` is commented out.
2. In production, non-HTTPS requests get `403 {success:false,message:"HTTPS required",error:"HTTPS_REQUIRED"}` (`app.ts:14-23`).
3. `express.json({limit:"10kb", verify})` stores the raw body as `req.rawBody` for HMAC (`app.ts:25-28`).
4. Global `verifyClientReq` (`app.ts:30`), then `cookieParser()`, then routes.
5. Mounts: `GET /api/health`, `/pixel` (public), `/tracking` (protected), `/auth`, then `notFound` and `errorHandler` (`app.ts:33-43`).
6. Graceful `SIGINT`/`SIGTERM` closes HTTP server and MongoDB (`server.ts:28-46`).

`verifyClientReq` (`src/middleware/verifyClientReq.ts`): requires `x-ts`, `x-nonce`, `x-sig` (64 lowercase hex), rejects timestamps outside ±30 s and replayed nonces (per-process map, 60 s cleanup), hashes the raw body with SHA-256, and compares `HMAC_SHA256(`${METHOD}\n${originalUrl}\n${ts}\n${nonce}\n${bodyHash}`)` with `timingSafeEqual`. Failure is `403` XML `<message>forbidden</message>` from `denyReq.ts`.

### 5.4 API surface

Except for `GET /api/health` (which returns `{status,message}` directly), JSON success responses use `ApiResponse.success`: `{ success:true, message, data }`; errors are `{ success:false, message }` (`src/utils/http/ApiRsponse.ts` — filename typo is real). `ApiError.code` is not returned to clients. Every route in this table is also behind the global HMAC gate.

| Method + path | Auth / limits | Behavior |
|---|---|---|
| `GET /api/health` | HMAC only | `{status:"ok", message:"Server is runnig perfectly"}` (typo deliberate in code) |
| `GET /auth/google/login` | IP 10/10min | Returns Google URL and encrypted state values `_ms__i`, `o_bh_h` |
| `POST /auth/google/callback` | IP 10/10min, lockout check | Body `{paramsCode, paramsState, _ms__i, o_bh_h}`; upserts user/tokens, creates session, returns `{user, sessionCookies:{OG_L,T_ls_}}` |
| `GET /auth/get/session` | `authenticator`, 300/min IP + 60/min user | Returns `{user:{id,email,name,picture}}`; may rotate session via response headers |
| `DELETE /auth/sessions/:sessionId` | `authenticator` + CSRF, 15/min user | Marks session revoked, reason `revoked-by-user` (an update, not a delete) |
| `POST /auth/logout-all` | `authenticator` + CSRF, 10/min user | Revokes all sessions, reason `logout-all` |
| `POST /auth/logout` | `authenticator` + CSRF, 3/min user | Revokes current session, reason `logout` |
| `GET /tracking/get` | `authenticator`, 60/min user | Up to 100 tracked emails, newest first |
| `POST /tracking/sent` | `authenticator` + CSRF, 120/min user | Body `{trackingToken, subject?, recipient?, sentAt?, messageId?}`; SHA-256-hashes token and upserts status `sent` |
| `GET /pixel/open/:token` | HMAC + 120/min IP | Public pixel; token must be exactly 43 base64url chars; always returns GIF |
| anything else | HMAC then 404 | `{success:false,message:"Route not found"}` |

Rate limits are in `src/middleware/rate-limit.middleware.ts`; Redis is used when `REDIS_URL` is set. Auth-failure lockout (`src/utils/auth/auth-failure-guard.ts`): 10 failures/10 min → 30 min lockout, in-memory per process.

### 5.5 Data model (`src/database/init.indexs.ts`, `src/modules/*/*.types.ts`)

Collection names come from env. Shapes:

- **users**: `_id`, `googleId`, normalized `email` (trim + lowercase), `name`, `picture?`, `emailVerified?`, `createdAt`, `updatedAt`. Unique indexes on `email` and partial `googleId`.
- **google_accounts**: `_id`, `userId`, `email`, `encryptedTokens` (`iv:tag:ciphertext`, AES-256-GCM), `scopes[]`, `expiresAt?`, timestamps. Unique `userId` and `email`.
- **sessions**: `_id`, `userId`, `sessionIdHash` (SHA-256 of raw token), `createdAt`, `lastSeenAt`, `expiresAt`, `revokedAt?`, `revokeReason?`, `rotatedAt?`, `rotatedToHash?`, `userAgent?`, `ipAddress?`. Unique `sessionIdHash`; TTL index on `expiresAt` (`expireAfterSeconds: 0`).
- **tracked emails**: `_id`, `userId`, `uniqueToken` (hashed), `status: "pending"|"sent"|"opened"`, `messageId?`, `subject?`, `recipient: string[]` (**singular field name, keep it**), `recipientCount`, `opened`, `openCount`, `sentAt?`, `firstOpenedAt?`, `lastOpenedAt?`, timestamps. Indexes on `userId`, `uniqueToken` (unique partial), `messageId`, `createdAt:-1`.
- **email_opens**: `_id`, `trackedEmailId`, `userId`, `uniqueToken`, `messageId?`, `openedAt`, `userAgent`, `ip`, `isMobile`, `os`, `browser`, `isSelf`. Indexes on `{trackedEmailId,openedAt:-1}`, `uniqueToken`, `openedAt:-1`. No TTL.

Raw token format: 32 random bytes base64url (43 chars) for sessions and pixels; only SHA-256 hashes are persisted. Google tokens use AES-256-GCM with a primary key and a secondary key for OAuth state/PKCE/nonce (`src/utils/security/crypto.ts`).

### 5.6 Auth internals

- `authenticator` (`src/middleware/authenticator.ts:20-41`) requires both `x-session-token` and `x-csrf-token`, validates UA/IP (`x-client-ua`, `x-client-ip`), sets `req.userId`/`req.sessionId`/`req.sessionToken`, emits rotation headers `x-r-session-token`/`x-r-csrf-token`, and triggers Google token refresh (`validateGoogleAC`) on every protected route.
- CSRF token = HMAC-SHA256(`SESSION_SECRET`, session document id) in base64url; `requireCsrf` applies to unsafe methods (`src/middleware/csrf.middleware.ts`). Protected GETs only check header presence.
- `SessionService` (`src/modules/session/session.service.ts`): rotation every `SESSION_ROTATION_INTERVAL_SECONDS` with a grace window; high-risk anomaly = IP changed **and** browser/OS family changed → optional revocation.
- Google ID tokens are verified manually against Google JWKS (RS256, iss/aud/exp/iat/nonce checks) in `src/utils/auth/google-jwt.ts`; there is no app-issued JWT.
- `cookieParser()` is registered but no server route reads cookies. Logout handlers revoke session(s) in MongoDB and then clear only the server-configured `RAW_COOKIE_NAME` cookie (`auth.controller.ts:194-214`); they do not clear the web app's `OG_L`/`T_ls_` cookies.
- Security events are JSON logs from `src/utils/security/security-log.ts`.

### 5.7 Jobs and dormant code

All background jobs are **disabled**: `startJobs()` is commented out in `server.ts:5,15` and every file under `src/jobs/` is commented out. `src/modules/gmail/gmail.service.ts` is fully commented out; no Gmail API call happens at runtime. The tracking-cleanup job references a repository method that does not exist. `src/modules/auth/auth.repository.ts_dummy`, `src/utils/userInfo.ts` (web) and `src/feature/email-tracking/gmail.ts` (extension) are dead placeholders.

---

## 6. `sidekick-web` (Next.js UI + BFF)

### 6.1 Stack and scripts

- Next.js 16.3.5, React 19.2.8, `next-themes` 0.4.6, `lucide-react` 1.47.0, Tailwind v4 via `@tailwindcss/postcss`, React Compiler enabled in `next.config.ts:3-6`.
- Scripts (`package.json:5-10`): `dev`, `build`, `start`, `lint` (`eslint`, flat config). No test/typecheck script.
- `tsconfig.json` strict, `moduleResolution: bundler`, alias `@/* → ./src/*`. ESLint config extends `next/core-web-vitals` and `next/typescript`.

### 6.2 Environment

Create a gitignored `.env` with: `API_BASE` (e.g. `http://localhost:5000`), `CLIENT_BASE` (e.g. `http://localhost:3000`), `INTERNAL_HMAC_SECRET` (**must equal the server's `SIGNED_HMAC_SECRET`**), `EXTENSION_ID` (extension's `browser.runtime.id`). `apiUrl.ts` requires HTTPS for `API_BASE` in production and rejects credentials/query/hash in the base.

### 6.3 Pages and route handlers

| Path | Kind | Purpose |
|---|---|---|
| `/` | client page | Untouched create-next-app starter; no real landing page |
| `/dashboard` | client page, protected | Session via `useSession()`; reads page query `?timeline=` (`7d` default), fetches `/api/tracking/get`, filters client-side and computes stats; much of the analytics UI is hard-coded |
| `/emails` | client page, protected | Same data via `/api/tracking/get`, full table, sign-in fallback |
| `/settings` | server page, protected | Renders settings UI; calls `getSession()` but discards the result; all sections are local state only |
| `/auth/success`, `/auth/error`, `/unauthorized`, global `not-found`, `loading` | pages | Auth result and error surfaces |
| `GET /auth/google/login`, `GET /auth/google/callback` | handlers | OAuth handshake with the server; see §3.2 |
| `GET /api/auth/session/browser` | handler | Used by browser `useSession()`; forwards to `/auth/get/session` |
| `GET /api/auth/session/get` | handler | Extension session probe; requires extension headers; returns **201** on success |
| `POST /api/auth/logout` | handler | Extension logout; forwards then deletes `OG_L`, `T_ls_` |
| `GET /api/mail/get?userId=…` | handler | Extension tracked-mail list; forwards to `/tracking/get?userId=…` |
| `POST /api/pixel/create` | handler | Extension draft pixel creation; only `{status:"draft"}` accepted |
| `GET /api/track/[id]` | handler | Public pixel proxy; accepts `<token>.gif`; always returns a GIF |
| `GET /api/tracking/get`, `POST /api/tracking/sent` | handlers | Browser list / extension send reporting |

### 6.4 Middleware and auth helpers

- `src/proxy.ts` (Next 16 middleware convention): protects `/dashboard`, `/emails`, `/settings`; checks **only presence** of cookie `OG_L`; redirects to `/unauthorized?from=<path>` otherwise. If `OG_L` exists on `/unauthorized`, redirects to `/`. No `/api/**` path is matched. Real authorization is at the API.
- `src/lib/auth/auth.client.ts`: module-level singleton + `useSyncExternalStore`; `useSession()` fetches `/api/auth/session/browser`; `refreshSession()` is exported but unused.
- `src/lib/auth/auth.server.ts`: `getSession()` via `signedFetch`; only consumer is `/settings` and its result is unused.
- Cookies (`src/lib/cookies.ts`): `OG_L`, `T_ls_`, `_ms__i`, `o_bh_h`; options `httpOnly`, `sameSite:"lax"`, `path:"/"`, `secure` in production, `maxAge` passed in **seconds** (login uses 600, callback uses 600000 — a known unit inconsistency).
- `src/lib/server/signedFetch.ts`: canonical string `[method, path, ts, nonce, sha256(body)].join("\n")` where `body` is `""` when `opts.body` is omitted and `JSON.stringify(opts.body)` otherwise; HMAC-SHA256 with `INTERNAL_HMAC_SECRET`; sends `x-ts`, `x-nonce`, `x-sig`, `x-client-ua`, `x-client-ip`, and cookies as `x-session-token`/`x-csrf-token`; writes rotated tokens back into cookies from `x-r-session-token`/`x-r-csrf-token`. The `path` passed here must match the server's `req.originalUrl`, including query strings.
- `src/lib/server/externalApiFetch.ts`: same signature scheme with empty-body hash, no session/CSRF headers; used only for the public pixel GET.
- `src/lib/server/extensionAuth.ts`: requires `x-client-type: extension` and `x-extension-id === EXTENSION_ID` (spoofable; not a secret).
- `src/utils/clientInfo.ts`: derives IP from `x-real-ip` / `x-forwarded-for` and validates UA; `src/utils/crypto.ts`: `generateToken()` = 43-char base64url; `src/lib/pixel.ts`: token regex, `.gif` stripping, `pixelUrlFor()`, `PIXEL_HEADERS`.
- `src/lib/statusHandler.ts`: maps 401→`/unauthorized`, 403→`/forbidden` (no such page); on success returns the upstream API response plus `headers`, on failure returns `{success:false,message}`.

### 6.5 UI and styling

- Layout (`src/app/layout.tsx`): Inter via `next/font/google`, `ThemeProviderC` (`next-themes`, class-based dark mode), shared `Header` + `Footer`.
- Settings components: `SettingsHeader`, `SettingsSidebar`, `PixelIntegrityCard`, `ProfileSection`, `TrackingPreferencesSection`, `NotificationsSection`, `ConnectedAccountsSection`, `DangerZoneSection`; plus primitives `Badge`, `SettingsSection`, `Toggle`, `ToggleRow`.
- `src/ui/ThemeSwitch.tsx` toggles light/dark with a hydration guard.
- Styling: Tailwind v4 with a custom Primer-derived token set in `src/app/globals.css` (`bg-background`, `bg-surface`, `bg-muted`, `border-border`, `text-headline`, `text-body`, `text-caption`, `text-link`, etc.), 6px radius, class-based dark mode. CSS recipe classes (`.btn-primary`, `.card`, …) are mostly unused; components use utilities.
- Dead/unreferenced: `src/components/layout/{Navbar,Footer}.tsx`, `src/components/errorHandlers/AuthError.tsx`, `src/utils/userInfo.ts`, `public/dashboard.html` (legacy TrackMail mock), `Session` type, `refreshSession()`.

---

## 7. `sidekick-extension` (WXT MV3)

### 7.1 Stack and manifest

- WXT 0.21.4 + `@wxt-dev/module-react`, React 19.3.0, Tailwind v4 via `@tailwindcss/vite`, TypeScript 5.9.3, `web-ext` (unused).
- Scripts (`package.json:7-16`): `dev`, `dev:firefox`, `build`, `build:firefox`, `zip`, `zip:firefox`, `compile` (`tsc --noEmit`), `postinstall` (`wxt prepare`).
- `wxt.config.ts:11-36`: name `SideKick Tracker (RJ)`, version `0.1.2`, permissions `storage`, `tabs`, `activeTab`, `scripting`, optional host permission `<all_urls>`, host permissions `https://mail.google.com/*`, `https://sidekick-tracker-web.vercel.app/*`, `http://localhost:3000/*`.
- `tsconfig.json` extends generated `.wxt/tsconfig.json` (strict, `verbatimModuleSyntax`, aliases `@/*`, `~/*` → `src/*`).

### 7.2 Entrypoints

- **Background** (`src/entrypoints/background/index.ts`): MV3 service worker. On startup opens session storage to untrusted contexts and re-injects the content script into open Gmail tabs. `runtime.onMessage` handles `OPEN_SIGN_IN`, `GET_COMPOSE_STATE`, `TRACK_EMAIL`, `EMAIL_SENT`, `REQUEST_HOST_PERMISSIONS`, `CHECK_HOST_PERMISSIONS`. Does not validate `sender`.
- **Content** (`src/entrypoints/content/index.ts`): matches `https://mail.google.com/*`, `runAt: document_start`, guarded by `window.__sidekickContentStarted`. Handles `GET_COMPOSE_STATE` and `INJECT_PIXEL`, then initializes `initSelfOpenGuard`, `initEditorTracking`, `initSendDetection`, and compose-removal observation (`src/feature/email-tracking/content/index.ts:9-18`).
- **Popup** (`src/entrypoints/popup/`): React `App` with session state, home/tracked views, sign-in/logout buttons; `main.tsx` renders it in `StrictMode` (commented-out `SessionProvider` wiring).

### 7.3 Message protocol

Action strings in `src/shared/constants/api.ts:5-9` (two permission actions are inline in background):

| Action | From → to | Payload / response |
|---|---|---|
| `OPEN_SIGN_IN` | Popup → background | Opens `${API_BASE_URL}/auth/google/login` in a tab |
| `GET_COMPOSE_STATE` | Popup → background → active tab | → `ComposeState`: `{supported, hasCompose, recipient[], recipientCount, subject?, trackedToken?}` |
| `TRACK_EMAIL` | Popup → background | → `{ok:true,trackingToken}` or `{ok:false,reason,message?}`; reasons: `no-gmail-tab`, `content-unreachable`, `no-compose`, `unauthenticated`, `server-error`, `already-tracked` |
| `INJECT_PIXEL` | Background → content | `{trackingToken, pixelUrl, subject}` → `{ok:true}` or `{ok:false,reason}` |
| `EMAIL_SENT` | Content → background | `{trackingToken, subject, recipient[], sentAt}` → `{ok:true,duplicate?}` or `{ok:false,reason}` |
| `REQUEST_HOST_PERMISSIONS` / `CHECK_HOST_PERMISSIONS` | no callers | `{origins}` → `{granted}` / `{has}` |

Helpers: `shared/utils/message/runtimeMessage.ts` swallows errors and returns `null`; `tab-message.ts` retries up to 3 times (100 ms) and auto-injects the content script once.

### 7.4 Gmail tracking details

- Selectors (`src/feature/email-tracking/content/selectors.ts`): editor `div.Am.Al.editable[contenteditable="true"]`, subject `input[name="subjectbox"]`, pixel attribute `data-sidekick-token`, compose root `div[role="dialog"], div.adn.ao3`, send button `div[role="button"][data-tooltip^="Send"], div[role="button"][aria-label^="Send"]`, recipients `span[email]`.
- `content/editor.ts` picks focused → last-focused → last-visible editor; `content/compose.ts` extracts subject, deduplicated/lowercased recipients, and detects an already-injected token (including via URL regex `/\/api\/track\/([^/?#]+)\.gif/`).
- `content/pixel.ts` inserts `<img src=… width=1 height=1 data-sidekick-token=…>` with `execCommand("insertHTML")` and a DOM fallback; verifies the token afterwards.
- `content/sentDetector.ts` records a pending send on Send click or Ctrl/Cmd+Enter within a 60 s window; `content/domObserver.ts` flushes when a node containing the pixel is removed. `content/sendState.ts` plus `browser.storage.session["sent:<token>"]` guard duplicates.
- `content/selfOpenGuard.ts` rewrites pixel `src` to a transparent data URI for rendered mail (never the composer) using a 43-char URL regex and a `MutationObserver`; it does not watch `src` attribute changes.
- Draft state: `shared/utils/syncStore.ts` key `trackedDrafts` in `browser.storage.sync`, shape `{id, trackingToken, recipient[], subject, status:"draft"|"sent"|"opened", updatedAt}`.

### 7.5 API client and UI

- `shared/utils/apiReq.ts`: `fetch(`${API_BASE_URL}${path}`, {credentials:"include", headers:{Content-Type, x-extension-id: browser.runtime.id, x-client-type:"extension"}})`; throws `apiClientError` when `!res.ok || !body.success`; returns `body.data`. `API_BASE_URL` is hardcoded to `http://localhost:3000` (`shared/constants/api.ts:1`) — a packaged production build will still call localhost.
- Endpoints used: `/api/auth/session/get`, `/api/auth/logout`, `/api/mail/get?userId=…`, `/api/pixel/create`, `/api/tracking/sent`, `/auth/google/login`.
- UI: `components/{Header,Loading,Login,MainRoute}.tsx`, `pages/dashboard/components/DashBoard.tsx` (track card, inert "How it works"), `pages/tracked-mails/TrackedMailsView.tsx` (recent list with `formatTimeAgo`), `feature/email-tracking/components/TrackEmailCard.tsx`; Primer-like Tailwind tokens in `styles/global.css`; remote Google Fonts import.
- Dead code: `src/feature/email-tracking/gmail.ts` (fully commented), unused `SessionProvider`, `removeDraft()`, `CLIENT_BASE_URL`, several exported types, template SVGs.

---

## 8. How to change things safely

| Task | Files to touch |
|---|---|
| Add/rename an API route | `sidekick-server/src/modules/<domain>/*.routes.ts`, controller, service, repository, types; update `src/app.ts` only for new mounts |
| Change env requirements | `sidekick-server/src/config/env.ts` **and** `.env.example` (keep them in sync; remember required vars missing today) |
| Change signing/HMAC contract | `sidekick-web/src/lib/server/signedFetch.ts`, `externalApiFetch.ts`, and `sidekick-server/src/middleware/verifyClientReq.ts` together; canonical string and secret must match |
| Change auth/cookies | `sidekick-web/src/lib/auth/*`, `src/lib/cookies.ts`, both `auth/google/*/route.ts`, `sidekick-server/src/modules/auth/auth.controller.ts`, `middleware/{authenticator,csrf.middleware}.ts` |
| Change pixel/open behavior | `sidekick-web/src/app/api/track/[id]/route.ts`, `src/lib/pixel.ts`, `sidekick-server/src/modules/tracking/{controller,service,repository,types}.ts` |
| Change compose injection | `sidekick-extension/src/feature/email-tracking/content/*` and `trackingService.ts` |
| Change extension↔web contract | `sidekick-extension/src/shared/constants/api.ts`, `shared/utils/{apiReq,message/*}.ts`, `sidekick-web/src/app/api/**` |
| Change UI styling | `sidekick-web/src/app/globals.css` or `sidekick-extension/src/styles/global.css`; both use Primer-like Tailwind token layers independently |

When adding a new tracked-email field, update both web `ApiResponse` types and extension `TrackedMailsView` normalization, and preserve the singular `recipient` field name.

---

## 9. Security model and known caveats

**Implemented controls:** global request HMAC with timestamp/nonce replay protection; AES-256-GCM encryption of Google tokens and OAuth state/PKCE values; Google ID-token verification via JWKS; opaque session tokens with hashed storage, rotation, grace window, revocation, and IP/UA anomaly checks; CSRF HMAC on unsafe methods; rate limits; auth-failure lockout; hashed pixel tokens; no-cache pixel responses.

**Live caveats to keep in mind (verify before acting on them):**

- Extension trust is based on client-supplied `x-client-type` / `x-extension-id` headers; the ID is public and spoofable. Session cookies remain the real credential.
- Web proxy checks only cookie *presence*; no API route is covered by `proxy.ts`.
- `x-real-ip` / `x-forwarded-for` are accepted from incoming headers; IP-bound session checks can be influenced unless a trusted proxy sanitizes them.
- Nonce replay cache and auth-failure lockout are always per-process; only rate-limit state uses shared Redis storage when `REDIS_URL` is configured.
- `helmet()` and `cors()` are installed but never applied; `/api/health` is HMAC-gated but otherwise public.
- Raw recipient IPs are stored in `email_opens`; retention/cleanup jobs are disabled.
- Self-open grace (90 s) marks early opens as `isSelf` and does not increment `openCount` — genuine fast recipient opens are undercounted.
- The extension self-open guard only observes added nodes and 43-char pixel URLs; Gmail image proxying can defeat it.
- `SIGNED_HMAC_SECRET` (server) and `INTERNAL_HMAC_SECRET` (web) must match; rotating only one breaks all BFF calls. Web has no support for the server's previous-secret rotation (`INTERNAL_HMAC_SECRET_PREV`).
- Cookie `maxAge` units differ between web (seconds) and server helper (milliseconds); server logout clears a differently named cookie.
- Web UI links `/logout`, `/documentation`, `/contact-us`, `/forbidden` have no pages; `/settings` anchors `#billing`/`#security` have no sections.
- Extension production API URL is hardcoded to localhost; `sameSite:"lax"` cookies may not be attached to extension-origin cross-site fetches.
- `.env.example` cannot boot the server as-is (missing required keys, invalid `TRUST_PROXY=0`).
- Dashboard analytics are largely mocked; many settings controls are local-state only.

---

## 10. Historical document authority

These root Markdown files are tracked in git but **deleted in the current working tree**; read them with `git show HEAD:<file>` if needed, and do not restore them incidentally.

| Document | How to use it |
|---|---|
| `SECURITY-REVIEW.md` | Best threat model and severity vocabulary, but written against `feature/tracking` at `9b69ded` (2026-10-31). Re-check every status/file path against current code before repeating it. |
| `api.open.md` | Best statement of open-tracking intent and event data model. Obsolete bits: `signInternalFetch.ts` (replaced by `externalApiFetch.ts`), per-token rate-limit key (replaced by IP key), "no open read endpoint" (now `/tracking/get`). |
| `auth-requiremet.md` | Requirements sketch only. Its `/api/auth/me`, GET callback, `RAW_COOKIE_NAME`, and `src/integrations/google/*` paths are not the implemented design. |
| `last.res.md` | Old in-progress handoff about recipient collection and duplicate DB saves; useful only for why the field is singular `recipient`. |
| `track.sidekick.md` | Dated 2026-10-17 build/bug audit; useful root-cause history, but many statuses are stale (tracked-mail UI, logout, unauthorized/settings pages now exist). |
| `pixel-injector-plan.md` | Abandoned different product (rule-based arbitrary-site injector). Do not treat as a pending feature of this Gmail tracker. |
| `README.md` | Broken stub: points to `server-structure.md`, deleted in commit `4dcc452`. |

Git conventions: branches use `feat/<topic>`, `feature/<topic>`, `refactor/<topic>`; commit messages are mostly Conventional Commits (`feat:`, `fix(extension):`, `refactor(web):`, `chore:`) with some free-form exceptions. PR merges are used. Never commit `.env`, secrets, generated build output, or unrelated worktree changes.

---

## 11. Verification checklist (do this twice for non-trivial changes)

1. `npm --prefix sidekick-server run build` — no TypeScript errors.
2. `npm --prefix sidekick-web run lint` and `npm --prefix sidekick-web run build`.
3. `npm --prefix sidekick-extension run compile` and `npm --prefix sidekick-extension run build`.
4. `git diff --check` and `git status --short` — confirm only intended files changed; no secrets or generated artifacts.
5. Manual smoke: sign in; dashboard/emails load; popup sign-in; create+inject a draft pixel; send detection; open the pixel URL and confirm an `email_opens` row; logout.
6. Re-read the diff against §3 flows and §8 change map, then repeat steps 1–4.

If a verification command is unavailable or fails for pre-existing reasons, report that explicitly instead of claiming success.
