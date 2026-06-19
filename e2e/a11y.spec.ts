import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectNoSeriousViolations(
  page: import("@playwright/test").Page,
) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );
  expect(serious, JSON.stringify(serious.map((v) => v.id))).toEqual([]);
}

const SURFACES = [
  "/signin",
  "/kitchen-sink",
  "/transactions/demo-txn",
  "/transactions/demo-txn/offers",
  "/transactions/demo-txn/documents",
  "/transactions/demo-txn/disclosures",
  "/transactions/demo-txn/repairs",
  "/notifications",
];

for (const path of SURFACES) {
  test(`no serious accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expectNoSeriousViolations(page);
  });
}

test("command palette opens with Ctrl+K and closes with Escape", async ({
  page,
}) => {
  await page.goto("/transactions/demo-txn");
  await expect(page.getByText("Transaction overview")).toBeVisible();
  await page.waitForTimeout(1000);
  await page.locator("body").click();
  await page.keyboard.press("Control+k");
  await expect(page.getByPlaceholder("Type a command…")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByPlaceholder("Type a command…")).toBeHidden();
});

test("dialog is keyboard-dismissible (focus management)", async ({ page }) => {
  await page.goto("/kitchen-sink");
  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("kitchen-sink visual snapshot", async ({ page }) => {
  await page.goto("/kitchen-sink");
  await expect(page).toHaveScreenshot("kitchen-sink.png", {
    maxDiffPixelRatio: 0.02,
  });
});
