import { expect, test, type Browser, type Page } from "@playwright/test";
import { AUTH_STATE_PATHS } from "./support/auth";
import { E2E_ADMIN } from "./support/env";

/*
 * Document review, end to end: a supplier uploads → an admin decides →
 * the supplier and buyers see the result. Plus who must never get in.
 * Serial: the tests share documents uploaded by the first one.
 */
test.describe.configure({ mode: "serial" });

const SIGNED_OUT = { cookies: [], origins: [] };
const DOCS = { verify: "E2E halal certificate", reject: "E2E business licence", private: "E2E private test report", expired: "E2E expired ISO" };
const PDF = Buffer.from("%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF");
let privateFileUrl = "";

async function as(browser: Browser, storageState: string | typeof SIGNED_OUT, run: (page: Page) => Promise<void>) {
  const context = await browser.newContext({ storageState });
  try {
    await run(await context.newPage());
  } finally {
    await context.close();
  }
}

async function asAdmin(browser: Browser, run: (page: Page) => Promise<void>) {
  await as(browser, SIGNED_OUT, async (page) => {
    await page.goto("/en/login");
    await page.getByLabel("Work email", { exact: true }).fill(E2E_ADMIN.email);
    await page.getByLabel("Password", { exact: true }).fill(E2E_ADMIN.password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/admin\/dashboard$/);
    await run(page);
  });
}

async function upload(page: Page, doc: { name: string; type: string; visibility: string; expiry?: string }) {
  await page.getByRole("button", { name: "Upload document" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input[type=file]").setInputFiles({ name: "sample.pdf", mimeType: "application/pdf", buffer: PDF });
  await dialog.getByLabel("Document name").fill(doc.name);
  await dialog.locator("select[name=type]").selectOption(doc.type);
  if (doc.expiry) await dialog.locator("input[name=expiryDate]").fill(doc.expiry);
  await dialog.locator("label").filter({ has: page.locator(`input[value=${doc.visibility}]`) }).click();
  await dialog.getByRole("button", { name: "Upload document" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText(doc.name, { exact: true })).toBeVisible();
}

test("supplier uploads documents that wait for review", async ({ browser }) => {
  test.setTimeout(90_000);
  await as(browser, AUTH_STATE_PATHS.supplier, async (page) => {
    await page.goto("/en/supplier/documents");
    await upload(page, { name: DOCS.verify, type: "HALAL", visibility: "BUYERS" });
    await upload(page, { name: DOCS.reject, type: "BUSINESS_LICENSE", visibility: "BUYERS" });
    await upload(page, { name: DOCS.expired, type: "ISO", visibility: "BUYERS", expiry: "2024-01-01" });
    await upload(page, { name: DOCS.private, type: "PRODUCT_TEST", visibility: "PRIVATE" });
    const row = page.getByRole("listitem").filter({ hasText: DOCS.private });
    privateFileUrl = (await row.locator('a[href^="/api/files/"]').first().getAttribute("href")) ?? "";
    expect(privateFileUrl).toContain("/api/files/");
  });
});

test("admin sees the queue but never private documents", async ({ browser }) => {
  await asAdmin(browser, async (page) => {
    await expect(page.getByRole("heading", { level: 1, name: "Document review" })).toBeVisible();
    await page.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name: /^Document review/ }).click();
    await expect(page.getByRole("link", { name: DOCS.verify })).toBeVisible();
    await expect(page.getByText(DOCS.private)).toHaveCount(0);
    expect((await page.request.get(privateFileUrl)).status()).toBe(404);
  });
});

test("admin verifies only with a source, and buyers see it", async ({ browser }) => {
  const source = "BPJPH halal register, number found";
  await asAdmin(browser, async (page) => {
    await page.goto("/en/admin/documents");
    await page.getByRole("link", { name: DOCS.verify }).click();
    const file = await page.getByRole("link", { name: "Open in a new tab" }).getAttribute("href");
    expect((await page.request.get(file!)).status()).toBe(200);

    await page.getByText("You confirmed it with the issuer.").click();
    await page.getByRole("button", { name: "Save decision" }).click();
    await expect(page.getByText("Write at least 10 characters.")).toBeVisible();

    await page.getByLabel("Where did you confirm it?").fill(source);
    await page.getByRole("button", { name: "Save decision" }).click();
    await expect(page).toHaveURL(/\/en\/admin\/documents$/);
    await expect(page.getByRole("link", { name: DOCS.verify })).toHaveCount(0);
    await page.goto("/en/admin/documents?status=VERIFIED");
    await expect(page.getByRole("link", { name: DOCS.verify })).toBeVisible();
  });
  await as(browser, AUTH_STATE_PATHS.buyer, async (page) => {
    await page.goto("/en/suppliers/kelapa-sari-organik");
    const row = page.getByRole("row").filter({ hasText: DOCS.verify });
    await expect(row).toContainText("Independently verified");
    await expect(row).toContainText(source);
  });
});

test("admin rejects with a reason that only the supplier sees", async ({ browser }) => {
  const reason = "Company name does not match the profile";
  await asAdmin(browser, async (page) => {
    await page.goto("/en/admin/documents");
    await page.getByRole("link", { name: DOCS.reject }).click();
    await page.getByText("Invalid, unreadable or does not match.").click();
    await page.getByLabel("Reason", { exact: true }).fill(reason);
    await page.getByRole("button", { name: "Save decision" }).click();
    await expect(page).toHaveURL(/\/en\/admin\/documents$/);
  });
  await as(browser, AUTH_STATE_PATHS.supplier, async (page) => {
    await page.goto("/en/supplier/documents");
    await expect(page.getByRole("listitem").filter({ hasText: DOCS.reject })).toContainText(reason);
  });
  await as(browser, AUTH_STATE_PATHS.buyer, async (page) => {
    await page.goto("/en/suppliers/kelapa-sari-organik");
    await expect(page.getByRole("row").filter({ hasText: DOCS.reject })).toContainText("Document rejected");
    expect(await page.content()).not.toContain(reason);
  });
});

test("the server refuses to verify an expired document", async ({ browser }) => {
  await asAdmin(browser, async (page) => {
    await page.goto("/en/admin/documents");
    await page.getByRole("link", { name: DOCS.expired }).click();
    const option = page.locator("input[name=decision][value=VERIFIED]");
    await expect(option).toBeDisabled();
    // Tamper with the form: submit VERIFIED through another, enabled option.
    await page.getByText("Invalid, unreadable or does not match.").click();
    await page.getByLabel("Reason", { exact: true }).fill("Tampered request from the browser");
    await page.locator("input[name=decision][value=REJECTED]").evaluate((el: HTMLInputElement) => (el.value = "VERIFIED"));
    await page.getByRole("button", { name: "Save decision" }).click();
    await expect(page.getByText("so it cannot be marked as verified")).toBeVisible();
  });
});

test("buyers, suppliers and guests cannot open the admin area", async ({ browser }) => {
  for (const [state, target] of [
    [AUTH_STATE_PATHS.buyer, /\/en\/buyer\/dashboard$/],
    [AUTH_STATE_PATHS.supplier, /\/en\/supplier\/dashboard$/],
    [SIGNED_OUT, /\/en\/login\?next=/],
  ] as const) {
    await as(browser, state, async (page) => {
      for (const path of ["/en/admin/dashboard", "/en/admin/documents"]) {
        await page.goto(path);
        await expect(page).toHaveURL(target);
      }
    });
  }
});

test("admin is kept out of buyer and supplier workspaces, and is not advertised", async ({ browser }) => {
  await asAdmin(browser, async (page) => {
    for (const path of ["/en/buyer/messages", "/en/supplier/documents", "/en/login"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/en\/admin\/dashboard$/);
    }
    await page.goto("/en/suppliers");
    await expect(page.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name: /^Document review/ })).toBeVisible();
  });
  await as(browser, SIGNED_OUT, async (page) => {
    for (const path of ["/en/login", "/en/register"]) {
      await page.goto(path);
      await expect(page.getByRole("main")).not.toContainText(/admin/i);
    }
  });
});
