# Real-Time Transaction Workspace

A live, reactive workspace for managing real-estate transactions — built on
**Next.js 16 (App Router, Cache Components)**, **React 19**, and **TanStack
Query**. Documents, offers, disclosures, repairs, and stage progress update in
place as events arrive, backed by an SSE transport with offline reconnect,
multi-tab consistency, and a full notification system.

> **Note on the framework:** this repo pins a pre-release Next.js with breaking
> changes from older versions. Read the relevant guide under
> `node_modules/next/dist/docs/` before changing framework-level code.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to
`/transactions/demo-txn`.

Everything runs in **demo mode** out of the box — no external services required.
To skip the login screen locally:

```bash
AUTH_DEV_BYPASS=1 npm run dev
```

## How it works

The app ships fully functional with in-process stand-ins for every external
dependency. Setting the corresponding environment variable flips each seam over
to the real integration (see [`.env.example`](.env.example)).

| Concern | Demo default | Real integration (env) |
| --- | --- | --- |
| Realtime transport | In-process broker | SSE proxy (`REALTIME_UPSTREAM_URL`) / WS (`NEXT_PUBLIC_REALTIME_WS_URL`) |
| Auth | Demo Credentials provider | GitHub OAuth (`AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`) |
| Telemetry | Console adapter | Sentry (`SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`) |
| Data store | File-backed (`.data/`) | Swap `src/lib/data/*` for the backend/DB |

### Realtime

- **SSE over the Fetch streaming API** (not native `EventSource`) so the client
  controls auth headers, `Last-Event-ID` resume, and reconnects.
- The browser connects to a same-origin route handler `GET /api/realtime`
  (`src/app/api/realtime/route.ts`), which authenticates the session, authorizes
  the user's channels, then either proxies the upstream stream or falls back to
  the in-process broker. Upstream URLs and service tokens never reach the client.
- The client transport (`src/components/realtime/realtime-provider.tsx`) runs a
  `connecting → live → reconnecting → offline` state machine with backoff +
  jitter, visibility/online pause-resume, and **Web Locks leader election** so
  one tab holds the connection and fans events to others via `BroadcastChannel`.
- Inbound frames are **Zod-validated** (`src/lib/realtime/events.ts`) before
  touching the cache. Events either apply an **optimistic patch** or trigger a
  **precise invalidation** (`src/lib/realtime/invalidation-map.ts`) — never a
  blanket refetch.

See [`docs/realtime.md`](docs/realtime.md) for the full architecture.

### Notifications

Bell + unread badge, dropdown, paginated notification center, throttled/deduped
toasts, and per-category preferences (optimistic Server Actions, durably
persisted). Producers publish a domain event plus a `notification.created`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Start the production server (Node host required for SSE) |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run e2e` | End-to-end tests (Playwright + axe) |

## Testing

```bash
npm test                                          # invalidation map, reconnect backoff, event validation
npx playwright install chromium && npm run e2e    # live updates, offline replay, two-tab consistency, a11y
```

E2E covers live offer/document flips, toasts, the offline banner,
offline→reconnect replay, two-tab consistency, a Web Vitals budget, and axe
accessibility checks.

### Emitting events without a backend

In dev (or with `ALLOW_DEV_EMIT=1`), publish events directly:

```bash
POST /api/dev/emit?kind=offer|document|stage&listingId=demo-txn
```

## Configuration

Copy `.env.example` to `.env.local` and fill in what you need — all values are
optional. The realtime system can be killed entirely with
`NEXT_PUBLIC_REALTIME_ENABLED=false`, which degrades the app to plain
request/response.

## Project layout

```
src/
  app/                     # App Router: transactions, notifications, signin, API routes
    api/realtime/          # SSE route handler (proxy ↔ in-process broker)
  components/
    realtime/              # Client transport + connection banner
    notifications/         # Bell, dropdown, center, toasts, preferences
    transactions/          # Stage timeline, document upload/preview
    ui/                    # Radix-based design system primitives
  lib/
    realtime/              # Events, broker, transport, cache mapping, invalidation
    data/                  # Domain services + file-backed persistence
    observability/         # Telemetry seam
    auth.ts                # Authz seam used by every handler/action
docs/                      # Architecture (realtime.md) + status (STATUS.md)
e2e/                       # Playwright specs
```

## Status

The initiative is implemented and verified end-to-end; see
[`docs/STATUS.md`](docs/STATUS.md) for what's verified in-repo versus what
requires an external secret or a human (e.g. a manual screen-reader pass).
