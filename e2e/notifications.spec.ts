import { test, expect } from "@playwright/test";

test("mark read flips a specific item optimistically", async ({
  page,
  request,
}) => {
  const buyer = `MarkReadOne-${Date.now()}`;
  await request.post(
    `/api/dev/emit?kind=offer&listingId=demo-txn&buyer=${buyer}&amount=803000`,
  );
  await page.goto("/notifications");

  const row = page.locator("li", { hasText: buyer });
  const markButton = row.getByRole("button", { name: "Mark read" });
  await expect(markButton).toBeVisible({ timeout: 10_000 });

  await markButton.click();

  await expect(markButton).toHaveCount(0, { timeout: 5_000 });
});

test("mark all read clears every unread item (optimistic)", async ({
  page,
  request,
}) => {
  await request.post(
    "/api/dev/emit?kind=offer&listingId=demo-txn&buyer=AllRead%20Buyer&amount=804000",
  );
  await page.goto("/notifications");
  await expect(
    page.getByRole("button", { name: "Mark read" }).first(),
  ).toBeVisible({ timeout: 10_000 });

  await page.getByRole("button", { name: "Mark all read" }).click();

  await expect(page.getByRole("button", { name: "Mark read" })).toHaveCount(0, {
    timeout: 5_000,
  });
});

test("the bell badge reflects mark-all-read", async ({ page }) => {

  await page.goto("/notifications");
  await page.getByRole("button", { name: "Mark all read" }).click();
  await expect(page.getByRole("button", { name: "Mark read" })).toHaveCount(0, {
    timeout: 5_000,
  });

  await page.goto("/transactions/demo-txn");
  await expect(page.getByRole("button", { name: /unread/ })).toHaveCount(0, {
    timeout: 5_000,
  });
});
