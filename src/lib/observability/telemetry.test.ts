import { describe, it, expect } from "vitest";
import { setTelemetry, telemetry, type Telemetry } from "./telemetry";

describe("telemetry seam", () => {
  it("routes breadcrumbs/events/exceptions to the installed adapter", () => {
    const breadcrumbs: Array<{ category: string; message: string }> = [];
    const events: Array<{ name: string; data?: unknown }> = [];
    const exceptions: Array<{ error: unknown; context?: unknown }> = [];

    const adapter: Telemetry = {
      breadcrumb: (category, message) => breadcrumbs.push({ category, message }),
      event: (name, data) => events.push({ name, data }),
      captureException: (error, context) => exceptions.push({ error, context }),
    };
    setTelemetry(adapter);

    telemetry.breadcrumb("transport", "status: live");
    telemetry.event("transport.unauthorized");
    telemetry.captureException(new Error("boom"), { scope: "realtime-stream" });

    expect(breadcrumbs).toEqual([
      { category: "transport", message: "status: live" },
    ]);
    expect(events).toEqual([{ name: "transport.unauthorized", data: undefined }]);
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0].context).toEqual({ scope: "realtime-stream" });
    expect((exceptions[0].error as Error).message).toBe("boom");
  });
});
