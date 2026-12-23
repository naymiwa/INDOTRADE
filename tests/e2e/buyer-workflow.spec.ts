import { expect, test } from "@playwright/test";
import { AUTH_STATE_PATHS } from "./support/auth";
import { futureDate, uniqueSuffix } from "./support/data";

test.describe("buyer workflow", () => {
  test.use({ storageState: AUTH_STATE_PATHS.buyer });

  test("buyer can save a supplier, see it in saved list, and remove it", async ({ page }) => {
    await page.goto("/en/suppliers/banda-spice-traders");

    const saveButton = page.getByRole("button", { name: "Save supplier", exact: true });
    await expect(saveButton).toBeVisible();
    await expect(saveButton).toHaveAttribute("aria-pressed", "false");
    await saveButton.click();

    await expect(page.getByText("Supplier saved", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Saved", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.reload();
    await expect(page.getByRole("button", { name: "Saved", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // The shortcut is an icon in the header, not an item in the side menu.
    await expect(page.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name: "Saved suppliers" })).toHaveCount(0);
    await page.getByRole("banner").getByRole("link", { name: "Saved suppliers", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/buyer\/saved$/);
    const savedCard = page.locator("li").filter({ hasText: "Banda Spice Traders" });
    await expect(savedCard).toBeVisible();
    await expect(savedCard.getByRole("link", { name: "Request quote", exact: true })).toBeVisible();
    const savedToggle = savedCard.getByRole("button", { name: "Saved", exact: true });
    await expect(savedToggle).toHaveAttribute("aria-pressed", "true");

    await savedToggle.click();
    await expect(page.getByText("Removed from saved suppliers", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.locator("li").filter({ hasText: "Banda Spice Traders" })).toHaveCount(0);

    await page.goto("/en/suppliers/banda-spice-traders");
    await expect(page.getByRole("button", { name: "Save supplier", exact: true })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  test("empty RFQ form shows required field validation errors", async ({ page }) => {
    await page.goto("/en/buyer/rfqs/new");
    await page.getByRole("button", { name: "Send RFQ", exact: true }).click();

    await expect(page.getByText("Please fix the highlighted fields.")).toBeVisible();
    await expect(page).toHaveURL(/\/en\/buyer\/rfqs\/new$/);
    for (const field of ["title", "productName", "specifications", "quantity"]) {
      await expect(page.locator(`#${field}-error`)).toHaveText("This field is required.");
    }
    await expect(page.getByLabel("RFQ title", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Product", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Requirements", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Quantity", { exact: true })).toHaveAttribute("aria-invalid", "true");
  });

  test("invalid quantity and past delivery date are rejected", async ({ page }) => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const suffix = uniqueSuffix("invalid-rfq");

    await page.goto("/en/buyer/rfqs/new");
    await page.getByLabel("Product", { exact: true }).fill(`E2E Product ${suffix}`);
    await page.getByLabel("RFQ title", { exact: true }).fill(`E2E Invalid RFQ ${suffix}`);
    await page.getByLabel("Requirements", { exact: true }).fill("Validation test requirements");
    await page.getByLabel("Quantity", { exact: true }).fill("0");
    await page.getByLabel(/^Needed by/).fill(yesterday);
    await page.getByRole("button", { name: "Send RFQ", exact: true }).click();

    await expect(page.locator("#quantity-error")).toHaveText("Enter a number greater than zero.");
    await expect(page.locator("#deliveryDate-error")).toHaveText("Choose a date in the future.");
    await expect(page).toHaveURL(/\/en\/buyer\/rfqs\/new$/);
  });

  test("buyer can create and submit an RFQ that appears in detail and list pages", async ({
    page,
  }) => {
    const suffix = uniqueSuffix("rfq");
    const title = `E2E RFQ ${suffix}`;
    const productName = `E2E Coconut Sugar ${suffix}`;
    const specifications = "Fine grade, moisture <= 2%, E2E validation batch.";
    const packaging = "25 kg kraft bags";

    await page.goto("/en/buyer/rfqs/new");

    const categoryLabel = page
      .locator("label")
      .filter({ hasText: "Coconut & Natural Products" });
    await categoryLabel.click();
    await expect(
      page.getByRole("radio", { name: "Coconut & Natural Products", exact: true }),
    ).toBeChecked();

    await page.getByLabel("Product", { exact: true }).fill(productName);
    await page.getByLabel("RFQ title", { exact: true }).fill(title);
    await page.getByLabel("Requirements", { exact: true }).fill(specifications);
    await page.getByLabel(/^Packaging/).fill(packaging);
    await page.getByLabel("Quantity", { exact: true }).fill("500");
    await page.getByLabel("Destination country", { exact: true }).selectOption("JP");
    await page.getByLabel(/^Needed by/).fill(futureDate(60));
    await expect(page.getByText(/Goes to [1-9]\d* supplier/)).toBeVisible();

    await page.getByRole("button", { name: "Send RFQ", exact: true }).click();

    await expect(page).toHaveURL(/\/en\/buyer\/rfqs\/[^/?#]+/);
    await expect(page.getByText(/^RFQ sent to \d+ suppliers?$/)).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();

    const main = page.getByRole("main");
    await expect(main).toContainText(productName);
    await expect(main).toContainText("500 kg");
    await expect(main).toContainText("Japan");
    await expect(main).toContainText(specifications);
    await expect(main).toContainText(packaging);
    await expect(main).toContainText(/Sent to \d+ suppliers?/);

    await page.goto("/en/buyer/rfqs");
    const rfqLink = page.getByRole("link").filter({ hasText: title });
    await expect(rfqLink.first()).toBeVisible();
  });
});
