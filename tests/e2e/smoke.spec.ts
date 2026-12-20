import { expect, test } from "@playwright/test";

test.describe("public smoke", () => {
  test("landing page renders hero, navigation, and supplier search @smoke @mobile", async ({
    page,
  }) => {
    const response = await page.goto("/en");
    expect(response?.ok()).toBe(true);

    await expect(page).toHaveTitle(/NusaSource/);
    await expect(page.getByRole("banner").getByRole("link", { name: "NusaSource home" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Discover Indonesia");
    await expect(
      page.getByRole("searchbox", { name: "What do you want to source?" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Find suppliers" })).toBeVisible();
  });

  test("public discovery directories load without auth @smoke @mobile", async ({ page }) => {
    for (const { path, heading } of [
      { path: "/en/suppliers", heading: "Discover suppliers" },
      { path: "/en/products", heading: "Explore products" },
    ]) {
      const response = await page.goto(path);
      expect(response?.ok()).toBe(true);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await expect(page.getByRole("main")).toBeVisible();
    }
  });
});
