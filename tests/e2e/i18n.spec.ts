import { expect, test, type Page } from "@playwright/test";
import { loginAs } from "./support/auth";

const LOCALE_COOKIE = "NEXT_LOCALE";

function languageSwitcher(page: Page) {
  return page.getByRole("group", { name: /Switch language|Ganti bahasa/ }).first();
}

async function switchToIndonesian(page: Page) {
  await languageSwitcher(page).getByRole("button", { name: /Bahasa Indonesia/ }).click();
  await expect(page).toHaveURL(/\/id(\/|$|\?)/);
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
}

async function switchToEnglish(page: Page) {
  await languageSwitcher(page).getByRole("button", { name: /English/ }).click();
  await expect(page).toHaveURL(/\/en(\/|$|\?)/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
}

test.describe("internationalization", () => {
  test("switches from English to Indonesian on the landing page", async ({ page, context }) => {
    await page.goto("/en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Discover Indonesia");

    await switchToIndonesian(page);

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Temukan Indonesia");
    const nav = page.getByRole("banner").getByRole("navigation", { name: "Navigasi utama" });
    await expect(nav.getByRole("link", { name: "Cari Supplier" })).toHaveCount(0);
    await expect(nav.getByRole("link", { name: "Jelajahi Produk" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Cari supplier", exact: true })).toBeVisible();
    await expect(languageSwitcher(page).getByRole("button", { name: /Bahasa Indonesia/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const cookie = (await context.cookies()).find((c) => c.name === LOCALE_COOKIE);
    expect(cookie?.value).toBe("id");
  });

  test("keeps Indonesian across navigation", async ({ page }) => {
    await loginAs(page, "buyer");
    await switchToIndonesian(page);

    // Directory links live in the workspace sidebar, not in the public header.
    const nav = page.getByRole("navigation", { name: "Ruang kerja" });
    await nav.getByRole("link", { name: "Cari supplier" }).click();
    await expect(page).toHaveURL(/\/id\/suppliers$/);
    await expect(page.getByRole("heading", { level: 1, name: /Cari supplier/i })).toBeVisible();

    await nav.getByRole("link", { name: "Cari Produk" }).click();
    await expect(page).toHaveURL(/\/id\/products$/);
    await expect(page.getByRole("heading", { level: 1, name: /Jelajahi produk/i })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
  });

  test("persists the preference across reload and bare path visits", async ({ page, context }) => {
    await loginAs(page, "buyer");
    await page.goto("/en");
    await switchToIndonesian(page);

    await page.goto("/id/suppliers");
    await expect(page.getByRole("heading", { level: 1, name: /Cari supplier/i })).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/id\/suppliers$/);
    await expect(page.getByRole("heading", { level: 1, name: /Cari supplier/i })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "id");

    await page.goto("/");
    await expect(page).toHaveURL(/\/id$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    const cookie = (await context.cookies()).find((c) => c.name === LOCALE_COOKIE);
    expect(cookie?.value).toBe("id");
  });

  test("switches back to English and persists it", async ({ page, context }) => {
    await loginAs(page, "buyer");
    await page.goto("/id/suppliers");
    await expect(page.getByRole("heading", { level: 1, name: /Cari supplier/i })).toBeVisible();

    await switchToEnglish(page);

    await expect(page).toHaveURL(/\/en\/suppliers$/);
    await expect(page.getByRole("heading", { level: 1, name: "Discover suppliers" })).toBeVisible();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1, name: "Discover suppliers" })).toBeVisible();

    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    const cookie = (await context.cookies()).find((c) => c.name === LOCALE_COOKIE);
    expect(cookie?.value).toBe("en");
  });

  test("keeps path, query string, and filters when switching locale", async ({ page }) => {
    await loginAs(page, "buyer");
    await page.goto("/en/products?category=coconut-natural");
    await expect(page.getByRole("link", { name: "Organic Granulated Coconut Sugar" })).toBeVisible();

    await switchToIndonesian(page);

    await expect(page).toHaveURL(/\/id\/products\?/);
    expect(new URL(page.url()).searchParams.get("category")).toBe("coconut-natural");
    await expect(page.getByRole("heading", { level: 1, name: /Jelajahi produk/i })).toBeVisible();
    await expect(page.locator("#f-category")).toHaveValue("coconut-natural");
    await expect(page.getByRole("link", { name: "Organic Granulated Coconut Sugar" })).toBeVisible();
  });

  test("translates discovery filters and catalogue labels to Indonesian", async ({ page }) => {
    await loginAs(page, "buyer");
    await page.goto("/id/suppliers");

    await expect(page.getByRole("heading", { level: 1, name: /Cari supplier/i })).toBeVisible();
    await expect(page.getByText("Kategori", { exact: true })).toBeVisible();
    await expect(page.getByText("Provinsi", { exact: true })).toBeVisible();
    await expect(page.getByText("Sertifikasi", { exact: true })).toBeVisible();
    await expect(page.getByText("MOQ maksimum", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Kelapa Sari Organik" })).toBeVisible();
    await expect(page.locator("article").filter({ hasText: "Kelapa Sari Organik" })).toContainText(
      // Directory rows show the supplier's first category only.
      "Pertanian & Pangan",
    );

    await page.goto("/id/products");
    await expect(page.getByRole("heading", { level: 1, name: /Jelajahi produk/i })).toBeVisible();
    await expect(page.locator("#f-category option[value='coconut-natural']")).toContainText(
      "Kelapa & Produk Alami",
    );
  });
});
