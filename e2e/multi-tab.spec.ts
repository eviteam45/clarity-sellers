import { test, expect } from "@playwright/test";

test("two tabs stay consistent via cross-tab fan-out", async ({
  context,
  request,
}) => {
  const tabA = await context.newPage();
  const tabB = await context.newPage();

  await tabA.goto("/transactions/demo-txn/offers");
  await tabB.goto("/transactions/demo-txn/offers");
  await expect(tabA.getByText("Nguyen Family")).toBeVisible();
  await expect(tabB.getByText("Nguyen Family")).toBeVisible();
  await tabA.waitForTimeout(1500);

  await request.post(
    "/api/dev/emit?kind=offer&listingId=demo-txn&buyer=MultiTab%20Buyer&amount=825000",
  );

  await expect(tabA.getByRole("cell", { name: "MultiTab Buyer" })).toBeVisible({
    timeout: 10_000,
  });
  await expect(tabB.getByRole("cell", { name: "MultiTab Buyer" })).toBeVisible({
    timeout: 10_000,
  });
});
