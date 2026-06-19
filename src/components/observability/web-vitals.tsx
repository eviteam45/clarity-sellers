"use client";

import { useReportWebVitals } from "next/web-vitals";
import { telemetry } from "@/lib/observability/telemetry";

export function WebVitals() {
  useReportWebVitals((metric) => {
    telemetry.event("web-vital", {
      name: metric.name,
      value: Math.round(metric.value),
      id: metric.id,
      rating: metric.rating,
    });
  });
  return null;
}
