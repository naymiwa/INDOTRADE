import { expect, test, type Page } from "@playwright/test";
import { loginAs } from "./support/auth";

async function searchSuppliers(page: Page, query: string) {
  await page.locator("#q").fill(query);
  await page.getByRole("button", { name: "Search", exact: true }).click();
}

test.describe("public discovery", () => {
  test("landing page shows commodities and featured suppliers while directory nav is hidden from guests", async ({ page }) => {
    const response = await page.goto("/en");
    expect(response?.ok()).toBe(true);

    await expect(page).toHaveTitle(/NusaSource/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Discover Indonesia");

    const nav = page.getByRole("banner").getByRole("navigation", { name: "Main navigation" });
    await expect(nav.getByRole("link", { name: "Discover Suppliers" })).toHaveCount(0);
    await expect(nav.getByRole("link", { name: "Explore Products" })).toHaveCount(0);
    await expect(page.locator('a[href="/en/suppliers"]')).toHaveCount(0);

    await expect(page.getByRole("searchbox", { name: "What do you want to source?" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Find suppliers" })).toBeVisible();

    await expect(page.getByRole("heading", { name: "Explore products by category" })).toBeVisible();
    const categoryLink = page.getByRole("link", { name: /Coffee & Cocoa/ });
    await expect(categoryLink).toBeVisible();
    await expect(categoryLink).toHaveAttribute(
      "href",
      `/en/login?next=${encodeURIComponent("/en/products?category=coffee-cocoa")}`,
    );

    await expect(page.getByRole("heading", { name: "Featured suppliers" })).toBeVisible();
    await expect(page.locator('a[href^="/en/suppliers/"]').first()).toBeVisible();
  });

  test("featured suppliers advance by themselves and hold on hover", async ({ page }) => {
    await page.goto("/en");
    const deck = page.locator('[aria-roledescription="carousel"]');
    const active = deck.locator('div:not([inert]) > article h3');
    await deck.scrollIntoViewIfNeeded();
    const first = (await active.textContent())!;
    await expect(active).not.toHaveText(first, { timeout: 6_000 });

    await deck.locator("div:not([inert]) > article").hover();
    const held = (await active.textContent())!;
    await page.waitForTimeout(4_000);
    await expect(active).toHaveText(held);

    await page.getByRole("button", { name: "Next supplier" }).click();
    await expect(active).not.toHaveText(held);
  });

  test("guests are redirected from the product and supplier directories to login", async ({ page }) => {
    await page.goto("/en/products");
    await expect(page).toHaveURL(/\/en\/login\?next=%2Fen%2Fproducts$/);

    await page.goto("/id/products?category=coconut-natural");
    await expect(page).toHaveURL(/\/id\/login\?next=%2Fid%2Fproducts%3Fcategory%3Dcoconut-natural$/);

    await page.goto("/en/suppliers");
    await expect(page).toHaveURL(/\/en\/login\?next=%2Fen%2Fsuppliers$/);

    await page.goto("/id/suppliers?q=coconut");
    await expect(page).toHaveURL(/\/id\/login\?next=%2Fid%2Fsuppliers%3Fq%3Dcoconut$/);
  });

  test("supplier directory lists seeded suppliers", async ({ page }) => {
    await loginAs(page, "buyer");
    const response = await page.goto("/en/suppliers");
    expect(response?.ok()).toBe(true);

    await expect(page.getByRole("heading", { level: 1, name: "Discover suppliers" })).toBeVisible();
    await expect(page.locator("#results-heading")).toContainText(/\d+ results?/);
    await expect(page.getByRole("link", { name: "Kelapa Sari Organik" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Kopi Lereng Ijen" })).toBeVisible();
    await expect(page.getByText(/Supplier and product data marked/)).toHaveCount(0);
  });

  test("supplier keyword search filters results and shows an empty state", async ({ page }) => {
    await loginAs(page, "buyer");
    await page.goto("/en/suppliers");
    await expect(page.getByRole("link", { name: "Kelapa Sari Organik" })).toBeVisible();

    await searchSuppliers(page, "Kelapa Sari");
    await expect(page).toHaveURL(/\/en\/suppliers\?/);
    expect(new URL(page.url()).searchParams.get("q")).toBe("Kelapa Sari");
    await expect(page.getByRole("link", { name: "Kelapa Sari Organik" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Kopi Lereng Ijen" })).toHaveCount(0);
    await expect(page.locator("#q")).toHaveValue("Kelapa Sari");

    await searchSuppliers(page, "zzz-no-such-supplier-zzz");
    await expect(page.getByRole("heading", { name: "No suppliers match these filters" })).toBeVisible();
    await page.getByRole("link", { name: "Clear all" }).first().click();
    await expect(page).toHaveURL(/\/en\/suppliers$/);
    await expect(page.getByRole("link", { name: "Kelapa Sari Organik" })).toBeVisible();
  });

  test("supplier category filter narrows results and can be cleared", async ({ page }) => {
    await loginAs(page, "buyer");
    await page.goto("/en/suppliers");

    await page.locator("#f-category").selectOption("coffee-cocoa");
    await page.getByRole("button", { name: "Apply filters" }).click();

    await expect(page).toHaveURL(/\/en\/suppliers\?/);
    expect(new URL(page.url()).searchParams.get("category")).toBe("coffee-cocoa");
    await expect(page.locator("#f-category")).toHaveValue("coffee-cocoa");
    await expect(page.getByRole("link", { name: "Kopi Lereng Ijen" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Kelapa Sari Organik" })).toHaveCount(0);

    await page.getByRole("link", { name: "Clear all" }).first().click();
    await expect(page).toHaveURL(/\/en\/suppliers$/);
    await expect(page.getByRole("link", { name: "Kelapa Sari Organik" })).toBeVisible();
  });

  test("product directory lists seeded products", async ({ page }) => {
    await loginAs(page, "buyer");
    const response = await page.goto("/en/products");
    expect(response?.ok()).toBe(true);

    await expect(page.getByRole("heading", { level: 1, name: "Explore products" })).toBeVisible();
    const card = page.locator("article").filter({ has: page.getByRole("link", { name: "Organic Granulated Coconut Sugar" }) });
    await expect(card).toBeVisible();
    await expect(card).toContainText("Kelapa Sari Organik");
    await expect(page.locator("#f-category")).toBeVisible();
    await expect(page.locator("#f-supplier")).toBeVisible();
  });

  test("product directory category and keyword filters narrow results", async ({ page }) => {
    await loginAs(page, "buyer");
    await page.goto("/en/products");

    await page.locator("#f-category").selectOption("coconut-natural");
    await page.getByRole("button", { name: "Apply filters" }).click();

    await expect(page).toHaveURL(/\/en\/products\?/);
    expect(new URL(page.url()).searchParams.get("category")).toBe("coconut-natural");
    await expect(page.getByRole("link", { name: "Organic Granulated Coconut Sugar" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Java Ijen Arabica — Fully Washed Green Beans" })).toHaveCount(0);

    await page.locator("#q").fill("coconut sugar");
    await page.getByRole("button", { name: "Search", exact: true }).click();

    expect(new URL(page.url()).searchParams.get("q")).toBe("coconut sugar");
    expect(new URL(page.url()).searchParams.get("category")).toBe("coconut-natural");
    await expect(page.getByRole("link", { name: "Organic Granulated Coconut Sugar" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Coconut Nectar Syrup" })).toHaveCount(0);

    await page.locator("#q").fill("zzz-no-such-product-zzz");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByRole("heading", { name: "No products match these filters" })).toBeVisible();
  });

  test("supplier detail page shows profile sections and contact prompt for guests", async ({ page }) => {
    const response = await page.goto("/en/suppliers/kelapa-sari-organik");
    expect(response?.ok()).toBe(true);

    await expect(page.getByRole("heading", { level: 1, name: "Kelapa Sari Organik" })).toBeVisible();

    const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(breadcrumb.getByRole("link", { name: "Discover Suppliers" })).toBeVisible();

    await expect(page.getByRole("heading", { name: "Company overview" })).toBeVisible();
    await expect(page.locator("#products")).toBeVisible();
    // Each product is a compact row; its details open on click.
    const product = page.locator("#products details").filter({ hasText: "Organic Granulated Coconut Sugar" });
    await expect(product.getByText("Organic Granulated Coconut Sugar", { exact: true })).toBeVisible();
    await expect(product.getByText("Monthly capacity", { exact: true })).toBeHidden();
    await product.locator("summary").click();
    await expect(product.getByText("Monthly capacity", { exact: true })).toBeVisible();
    await expect(page.locator("#capabilities")).toBeVisible();
    await expect(page.locator("#documents")).toBeVisible();

    const signIn = page.getByRole("link", { name: "Sign in as a buyer to contact suppliers" });
    // One in the section bar, one in the contact card.
    await expect(signIn).toHaveCount(2);
    for (const link of await signIn.all()) {
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute(
        "href",
        `/en/login?next=${encodeURIComponent("/en/suppliers/kelapa-sari-organik")}`,
      );
    }
    await expect(page.getByText(/Supplier and product data marked/)).toHaveCount(0);
  });

  test("unknown supplier slug shows the localized not-found page", async ({ page }) => {
    // The supplier segment streams behind loading.tsx, so the HTTP status can be 200
    // even though the rendered experience is the localized not-found page.
    await page.goto("/en/suppliers/no-such-supplier-xyz");

    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByText("The page you are looking for does not exist or has been moved.")).toBeVisible();
    const home = page.getByRole("link", { name: "Back to home" });
    await expect(home).toHaveAttribute("href", "/en");
    await home.click();
    await expect(page).toHaveURL(/\/en$/);
  });

  test("unknown route shows the localized not-found page per locale", async ({ page }) => {
    const enResponse = await page.goto("/en/no-such-page-xyz");
    expect(enResponse?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();

    const idResponse = await page.goto("/id/no-such-page-xyz");
    expect(idResponse?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    await expect(page.getByRole("heading", { level: 1, name: "Halaman tidak ditemukan" })).toBeVisible();
    await expect(page.getByText("Halaman yang Anda cari tidak ada atau sudah dipindahkan.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Kembali ke beranda" })).toHaveAttribute("href", "/id");
  });
});
