import { test, expect, type Page } from "@playwright/test";

async function settle(page: Page) {
  await page.waitForTimeout(1500);
}

test("a new offer appears on the Offers page without a refresh", async ({
  page,
  request,
}) => {
  await page.goto("/transactions/demo-txn/offers");
  await expect(page.getByText("Nguyen Family")).toBeVisible();
  await settle(page);

  await request.post(
    "/api/dev/emit?kind=offer&listingId=demo-txn&buyer=Playwright%20Buyer&amount=830000",
  );

  await expect(
    page.getByRole("cell", { name: "Playwright Buyer" }),
  ).toBeVisible({ timeout: 10_000 });
});

test("a processed document flips status live", async ({ page, request }) => {
  await page.goto("/transactions/demo-txn/documents");
  await expect(page.getByText("Residential Listing Agreement")).toBeVisible();
  await settle(page);
  const processedBefore = await page.getByText("Processed").count();

  await request.post(
    "/api/dev/emit?kind=document&listingId=demo-txn&documentId=demo-txn-insp&name=Home%20Inspection%20Report",
  );

  await expect
    .poll(async () => page.getByText("Processed").count(), { timeout: 10_000 })
    .toBeGreaterThan(processedBefore);
});

test("a high-signal event raises a toast", async ({ page, request }) => {
  await page.goto("/transactions/demo-txn");
  await expect(page.getByText("Transaction overview")).toBeVisible();
  await settle(page);

  await request.post(
    "/api/dev/emit?kind=offer&listingId=demo-txn&buyer=Toast%20Buyer&amount=800000",
  );

  await expect(page.getByText("New offer received")).toBeVisible({
    timeout: 10_000,
  });
});

test("offline kills the connection and shows a banner", async ({
  page,
  context,
}) => {
  await page.goto("/transactions/demo-txn");
  await context.setOffline(true);
  await expect(page.getByText(/Offline|Reconnecting/)).toBeVisible({
    timeout: 10_000,
  });
  await context.setOffline(false);
});

test("missed events are replayed on reconnect (no manual refresh)", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/transactions/demo-txn/offers");
  await expect(page.getByText("Nguyen Family")).toBeVisible();
  await page.waitForTimeout(1500);

  await request.post(
    "/api/dev/emit?kind=offer&listingId=demo-txn&buyer=Before%20Offline&amount=801000",
  );
  await expect(
    page.getByRole("cell", { name: "Before Offline" }),
  ).toBeVisible({ timeout: 10_000 });

  await context.setOffline(true);
  await request.post(
    "/api/dev/emit?kind=offer&listingId=demo-txn&buyer=While%20Offline&amount=802000",
  );
  await page.waitForTimeout(500);
  await context.setOffline(false);

  await expect(
    page.getByRole("cell", { name: "While Offline" }),
  ).toBeVisible({ timeout: 15_000 });
});
