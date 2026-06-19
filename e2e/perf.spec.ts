import { test, expect } from "@playwright/test";

test("dashboard meets the Web Vitals budget", async ({ page }) => {
  await page.goto("/transactions/demo-txn", { waitUntil: "load" });

  const lcp = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let value = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            value = (entry as PerformanceEntry & { renderTime?: number }).renderTime ?? entry.startTime;
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        setTimeout(() => resolve(value), 1200);
      }),
  );

  const cls = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let sum = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { value: number; hadRecentInput: boolean }
          >) {
            if (!entry.hadRecentInput) sum += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(sum), 1200);
      }),
  );

  expect(lcp, "LCP budget").toBeLessThan(4000);
  expect(cls, "CLS budget (good < 0.1)").toBeLessThan(0.1);
});
