import { expect, test } from "@playwright/test";
import { AUTH_STATE_PATHS } from "./support/auth";
import { futureDate, uniqueSuffix } from "./support/data";
import { getE2eBaseUrl } from "./support/env";

const SEEDED_RFQ_TITLE = "Organic coconut sugar for private label";

test.describe("supplier workflow", () => {
  test.use({ storageState: AUTH_STATE_PATHS.supplier });

  test("supplier sees the incoming RFQ inbox and opens RFQ detail", async ({ page }) => {
    await page.goto("/en/supplier/rfqs");

    await expect(page.getByRole("heading", { level: 1, name: "Incoming RFQs" })).toBeVisible();
    const rfqLink = page.getByRole("link", { name: new RegExp(SEEDED_RFQ_TITLE) });
    await expect(rfqLink).toBeVisible();
    await rfqLink.click();

    await expect(page).toHaveURL(/\/en\/supplier\/rfqs\/[^/?#]+$/);
    await expect(page.getByRole("heading", { level: 1, name: SEEDED_RFQ_TITLE })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Send a quotation" })).toBeVisible();

    const main = page.getByRole("main");
    await expect(main).toContainText("Organic granulated coconut sugar");
    await expect(main).toContainText("20 MT");
    await expect(main).toContainText("Japan");
    await expect(main).toContainText(
      "Granulated, mesh 18–20, moisture ≤ 2%. Retail pouches 500 g with our private label artwork.",
    );
    await expect(main).toContainText("Private label 500 g stand-up pouches, 20 per carton");
    await expect(main).toContainText("Monthly volume about 5 tons after a successful first shipment.");
    await expect(page.getByLabel(/^Price per /)).toBeVisible();
    await expect(page.getByRole("button", { name: "Send quotation", exact: true })).toBeVisible();
  });

  test("supplier submits a quotation and buyer can see it on the RFQ detail page", async ({
    page,
    browser,
  }) => {
    const price = "4.50";
    const leadTime = "21";
    const paymentTerms = "30% deposit, 70% before shipment";
    const notes = `E2E quotation ${uniqueSuffix("quote")}`;

    await page.goto("/en/supplier/rfqs");
    await page.getByRole("link", { name: new RegExp(SEEDED_RFQ_TITLE) }).click();
    await expect(page).toHaveURL(/\/en\/supplier\/rfqs\/[^/?#]+$/);
    const rfqId = new URL(page.url()).pathname.split("/").pop();
    expect(rfqId).toBeTruthy();

    await page.getByLabel(/^Price per /).fill(price);
    await page.getByLabel("Currency", { exact: true }).selectOption("USD");
    await page.getByLabel("Lead time (days)", { exact: true }).fill(leadTime);
    await page.getByLabel(/^MOQ/).fill("10");
    await page.getByLabel(/^Can supply/).fill("50");
    await page.getByLabel("Payment terms", { exact: true }).fill(paymentTerms);
    await page.getByLabel(/^Incoterms/).selectOption("FOB");
    await page.getByLabel("Valid until", { exact: true }).fill(futureDate(30));
    await page.getByLabel(/^Notes/).fill(notes);

    await page.getByRole("button", { name: "Send quotation", exact: true }).click();

    await expect(page.getByText("Quotation sent", { exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: "Your quotation" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Update quotation", exact: true })).toBeVisible();
    await expect(page.getByLabel(/^Price per /)).toHaveValue("4.5");
    await expect(page.getByLabel(/^Notes/)).toHaveValue(notes);

    const buyerContext = await browser.newContext({
      storageState: AUTH_STATE_PATHS.buyer,
      baseURL: getE2eBaseUrl(),
    });
    try {
      const buyerPage = await buyerContext.newPage();
      await buyerPage.goto(`/en/buyer/rfqs/${rfqId}`);

      await expect(
        buyerPage.getByRole("heading", { level: 1, name: SEEDED_RFQ_TITLE }),
      ).toBeVisible();
      const buyerMain = buyerPage.getByRole("main");
      await expect(buyerMain).toContainText("Kelapa Sari Organik");
      await expect(buyerMain).toContainText("$4.50");
      await expect(buyerMain).toContainText(paymentTerms);
      await expect(buyerMain).toContainText("21 days");
      await expect(buyerMain).toContainText(notes);
      await expect(buyerMain).toContainText("Submitted");
      await expect(buyerMain).toContainText("Responses received");

      await buyerPage.goto("/en/buyer/rfqs");
      await expect(
        buyerPage.getByRole("link").filter({ hasText: SEEDED_RFQ_TITLE }).first(),
      ).toBeVisible();
    } finally {
      await buyerContext.close();
    }
  });
});
