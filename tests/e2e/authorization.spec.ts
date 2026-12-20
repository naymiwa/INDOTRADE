import { expect, test } from "@playwright/test";
import { AUTH_STATE_PATHS } from "./support/auth";

test.describe("buyer role authorization", () => {
  test.use({ storageState: AUTH_STATE_PATHS.buyer });

  test("buyer is redirected away from supplier-only routes without leaked supplier data", async ({
    page,
  }) => {
    for (const path of [
      "/en/supplier/dashboard",
      "/en/supplier/rfqs",
      "/en/supplier/rfqs/not-a-real-id",
    ]) {
      await page.goto(path);

      await expect(page).toHaveURL(/\/en\/buyer\/dashboard$/);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome back");
      await expect(page.getByRole("heading", { name: "Recent RFQs" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Profile completion" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Send quotation" })).toHaveCount(0);
    }
  });

  test("signed-in buyer visiting auth pages returns to buyer dashboard", async ({ page }) => {
    for (const path of ["/en/login", "/en/register"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/en\/buyer\/dashboard$/);
    }
  });

  test("buyer can still access buyer routes", async ({ page }) => {
    await page.goto("/en/buyer/dashboard");

    await expect(page).toHaveURL(/\/en\/buyer\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Recent RFQs" })).toBeVisible();
  });
});

test.describe("supplier role authorization", () => {
  test.use({ storageState: AUTH_STATE_PATHS.supplier });

  test("supplier is redirected away from buyer-only routes without leaked buyer data", async ({
    page,
  }) => {
    for (const path of [
      "/en/buyer/dashboard",
      "/en/buyer/rfqs",
      "/en/buyer/rfqs/new",
      "/en/buyer/rfqs/not-a-real-id",
    ]) {
      await page.goto(path);

      await expect(page).toHaveURL(/\/en\/supplier\/dashboard$/);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome back");
      await expect(page.getByRole("heading", { name: "Profile completion" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Recent RFQs" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Send RFQ" })).toHaveCount(0);
    }
  });

  test("signed-in supplier visiting auth pages returns to supplier dashboard", async ({ page }) => {
    for (const path of ["/en/login", "/en/register"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/en\/supplier\/dashboard$/);
    }
  });

  test("supplier can still access supplier routes", async ({ page }) => {
    await page.goto("/en/supplier/dashboard");

    await expect(page).toHaveURL(/\/en\/supplier\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Profile completion" })).toBeVisible();
  });
});
