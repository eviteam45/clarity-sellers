# Implementation status

The initiative is implemented and verified end-to-end. Below is what's real vs.
what genuinely requires an external secret or a human.

## Verified in-repo
- **Unit tests** (`npm test`): event→invalidation map, reconnection backoff +
  SSE parser, Zod event validation.
- **E2E** (`npm run e2e`, Playwright + axe): live offer, live document flip,
  toast, offline banner, **offline→reconnect replay**, **two-tab consistency**,
  **Web Vitals budget**, axe a11y (sign-in + kitchen-sink), visual snapshot.
- **Durable persistence**: notification preferences are file-backed
  (`.data/`, via `src/lib/data/persist.ts`) so they survive restarts.
- **Offline reconciliation**: the broker keeps a per-channel outbox and replays
  missed events on reconnect via `Last-Event-ID` (`src/lib/realtime/broker.ts`).
- **Transport**: SSE primary + WebSocket adapter behind one interface
  (`src/lib/realtime/transport.ts`; WS via `NEXT_PUBLIC_REALTIME_WS_URL`).

## Requires a secret/service (wired, inert until configured)
- **Sentry** — active only with `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`
  (`src/instrumentation*.ts`); otherwise the console telemetry adapter runs.
- **Real IdP** — GitHub OAuth activates with `AUTH_GITHUB_ID` /
  `AUTH_GITHUB_SECRET`; otherwise the demo Credentials provider is used.
- **Production datastore** — the file-backed store is for single-instance/dev;
  swap `src/lib/data/*` for the BE/DB at scale. The in-process broker outbox
  likewise becomes Postgres LISTEN/NOTIFY or Redis + a durable outbox.

## Human task
- **Manual screen-reader pass** — automated axe is green; a manual NVDA/VoiceOver
  pass is recommended before launch.

## Run
```bash
npm test
npx playwright install chromium && npm run e2e
AUTH_DEV_BYPASS=1 ALLOW_DEV_EMIT=1 npm run start
#   POST /api/dev/emit?kind=offer|document|stage&listingId=demo-txn
```
