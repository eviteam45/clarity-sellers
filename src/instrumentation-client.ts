import { setTelemetry } from "@/lib/observability/telemetry";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  void import("@sentry/nextjs").then((Sentry) => {
    Sentry.init({ dsn, tracesSampleRate: 0.1 });
    setTelemetry({
      breadcrumb: (category, message, data) =>
        Sentry.addBreadcrumb({ category, message, data }),
      event: (name, data) =>
        Sentry.captureMessage(name, { level: "info", extra: data }),
      captureException: (error, context) =>
        Sentry.captureException(error, { extra: context }),
    });
  });
}

export {};
