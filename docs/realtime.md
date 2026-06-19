# Real-Time Transaction Workspace — Architecture

How live data, notifications, and the transport fit together in this app
(Next.js 16 App Router, React 19, Cache Components).

## Transport

- **SSE over the Fetch streaming API** (not native `EventSource`), so we can set
  the `Last-Event-ID` and auth headers on the handshake and control reconnects.
- The browser connects to a **same-origin Next Route Handler** at
  `GET /api/realtime` (`src/app/api/realtime/route.ts`). It authenticates the
  session, authorizes the user's transaction channels, then either **proxies the
  back-end stream** (`REALTIME_UPSTREAM_URL`) or falls back to the **in-process
  broker** for local dev. The browser never sees the upstream URL or service
  credential.
- The client transport lives in `src/components/realtime/realtime-provider.tsx`:
  - Connection **state machine**: `connecting → live → reconnecting → offline`,
    surfaced by `ConnectionBanner`.
  - **Backoff + jitter** reconnect (`backoffDelay`), **visibility/online**
    pause-resume, and **Web Locks leader election** so one tab per browser holds
    the connection and fans events to the others over `BroadcastChannel`.
  - On `401` it stops and routes to `/signin` (session expiry).
  - Pure, unit-tested helpers in `src/lib/realtime/connection.ts`.

## Event contract (§6.1)

Defined in `src/lib/realtime/events.ts` and validated with **Zod** on every
inbound frame before it touches the cache:

```ts
{ id, type, entityType, entityId, listingId?, occurredAt, payload }
```

`id` drives dedupe + `Last-Event-ID` resume. `listingId` is the SSE channel.

## Cache mapping (the core)

Canonical client cache = **TanStack Query**. Two strategies per event
(`src/lib/realtime/cache.ts`):

1. **Optimistic patch** — surgical `setQueryData` for instant UI (e.g. prepend a
   new offer, flip a document to processed).
2. **Invalidation** — `affectedQueryKeys` (`src/lib/realtime/invalidation-map.ts`,
   pure + tested) returns the precise keys to invalidate. No blanket refetches.

Server Components prefetch into a dehydrated cache (`HydrationBoundary`) for
first paint with no waterfall; the client takes over for live updates.

## Auth

next-auth v5 (JWT, edge-free). `src/lib/auth.ts` is the authz seam used by every
route handler / action. Route protection: `auth()` guard in Server Components +
`src/proxy.ts` cookie gate. `AUTH_DEV_BYPASS=1` enables a demo session locally.

## Notifications

Service `src/lib/data/notifications.ts`; producers (`src/lib/realtime/producers.ts`)
publish a domain event **and** a `notification.created`. UI: bell + badge,
dropdown, paginated center, toasts (throttled/deduped, respect preferences),
per-category preferences (optimistic Server Actions).

## Observability & rollout (Goal 5)

- Telemetry seam `src/lib/observability/telemetry.ts` (swap the console adapter
  for Sentry in `instrumentation.ts` / `instrumentation-client.ts`). The
  transport reports status changes, `401`, and stream exceptions through it.
- Web Vitals via `WebVitals` → telemetry.
- Feature flag `NEXT_PUBLIC_REALTIME_ENABLED` (`src/lib/config/flags.ts`) gates
  the whole system; disabled = request/response only.

## Dev / testing

- `npm test` — unit tests for the invalidation map, the reconnection helpers,
  and event validation.
- `POST /api/dev/emit` (dev / `ALLOW_DEV_EMIT=1`) publishes events without the
  back end: `?kind=document|offer&listingId=…`.

## Open items

Deploy target (Node host required for SSE), real IdP, finalized BE §6.1 contract
(resume header, channel scoping, heartbeat owner), and the distributed broker
(Postgres LISTEN/NOTIFY or Redis) for multi-instance.
