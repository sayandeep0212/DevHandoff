import { expect, test } from "@playwright/test";

test("landing page renders hero slider and navigates to demo", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Your tests check logic. This checks the design." })
  ).toBeVisible();

  const slider = page.getByLabel("Design versus live comparison slider");
  await expect(slider).toBeVisible();
  await slider.fill("72");
  await expect(slider).toHaveValue("72");

  await page.getByRole("link", { name: "Explore sample report" }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.getByText(/Sample data — illustrative fixture only/i)).toBeVisible();
});

test("demo filters narrow mismatch list and show empty state", async ({ page }) => {
  await page.goto("/demo");
  await page.getByLabel("Search element, property, or token").fill("brand/600");
  await expect(page.getByText("Showing 1 of 6 sample mismatches")).toBeVisible();

  await page.getByLabel("Search element, property, or token").fill("does-not-exist-xyz");
  await expect(page.getByText("No sample mismatches match these filters.")).toBeVisible();
});

test("all public routes load cleanly", async ({ page }) => {
  for (const route of ["/pricing", "/sponsors", "/docs", "/privacy"]) {
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
  }
});
