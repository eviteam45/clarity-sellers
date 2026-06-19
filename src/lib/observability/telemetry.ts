export type TelemetryAttributes = Record<
  string,
  string | number | boolean | undefined
>;

export interface Telemetry {
  breadcrumb(category: string, message: string, data?: TelemetryAttributes): void;
  event(name: string, data?: TelemetryAttributes): void;
  captureException(error: unknown, context?: TelemetryAttributes): void;
}

function consoleTelemetry(): Telemetry {
  const dev = process.env.NODE_ENV !== "production";
  return {
    breadcrumb: (category, message, data) => {
      if (dev) console.debug(`[telemetry] ${category}: ${message}`, data ?? "");
    },
    event: (name, data) => {
      if (dev) console.debug(`[telemetry] event ${name}`, data ?? "");
    },
    captureException: (error, context) => {
      console.error("[telemetry] exception", error, context ?? "");
    },
  };
}

let impl: Telemetry = consoleTelemetry();

export function setTelemetry(next: Telemetry): void {
  impl = next;
}

export const telemetry: Telemetry = {
  breadcrumb: (category, message, data) => impl.breadcrumb(category, message, data),
  event: (name, data) => impl.event(name, data),
  captureException: (error, context) => impl.captureException(error, context),
};
