import { setTelemetry } from "@/lib/observability/telemetry";

export async function register(): Promise<void> {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  const Sentry = await import("@sentry/nextjs");
  Sentry.init({ dsn, tracesSampleRate: 0.1 });
  setTelemetry({
    breadcrumb: (category, message, data) =>
      Sentry.addBreadcrumb({ category, message, data }),
    event: (name, data) =>
      Sentry.captureMessage(name, { level: "info", extra: data }),
    captureException: (error, context) =>
      Sentry.captureException(error, { extra: context }),
  });
}

export async function onRequestError(
  error: unknown,
  request: { path?: string },
): Promise<void> {
  const { telemetry } = await import("@/lib/observability/telemetry");
  telemetry.captureException(error, { path: request?.path });
}
