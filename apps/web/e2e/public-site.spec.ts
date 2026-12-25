import { expect, test } from "@playwright/test";

test("landing page renders hero slider and navigates to report inspector", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Your tests check logic. This checks the design." })
  ).toBeVisible();

  const slider = page.getByLabel("Design versus live comparison slider");
  await expect(slider).toBeVisible();
  await slider.fill("72");
  await expect(slider).toHaveValue("72");

  await page.getByRole("link", { name: "Open report inspector" }).first().click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.getByText("No report loaded")).toBeVisible();
});

test("report inspector parses real pasted JSON and filters mismatches", async ({ page }) => {
  await page.goto("/demo");
  const payload = JSON.stringify({
    frame: "Hero / Desktop",
    viewport: "1440x900",
    theme: "light",
    coverage: 100,
    score: 90,
    mismatches: [
      {
        node: "cta-button",
        property: "padding",
        expected: "16px",
        actual: "12px",
        severity: "MUST_FIX",
      },
    ],
  });
  await page.getByLabel("Report JSON payload").fill(payload);
  await page.getByRole("button", { name: "Inspect report" }).click();
  await expect(page.getByRole("cell", { name: "cta-button" })).toBeVisible();
  await expect(page.getByText("90/100")).toBeVisible();
});

test("all public routes load cleanly", async ({ page }) => {
  for (const route of ["/pricing", "/sponsors", "/docs", "/privacy", "/login", "/register"]) {
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
  }
});
