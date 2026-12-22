import { expect, test, type Page } from "@playwright/test";
import { AUTH_STATE_PATHS } from "./support/auth";

/*
 * Messages flow, end to end:
 *   buyer starts a conversation from a supplier profile → follow-up message →
 *   supplier sees unread indicators → reads + replies → buyer sees the reply
 *   and read receipts → reuse instead of duplicate thread → privacy (404 for
 *   other users/roles) → guest redirect → mobile composer → realtime delivery
 *   to an already-open thread.
 *
 * Serial on purpose: the tests share one conversation id created by the first
 * test. The seeded demo data has no buyer↔kelapa-sari conversation, so the
 * flow starts clean on every run (the test DB is reset before each run).
 */

const SUPPLIER_NAME = "Kelapa Sari Organik";
/** From the supplier's side, the conversation row shows the buyer's company. */
const BUYER_COMPANY = "Sakura Natural Foods";
const FIRST_MESSAGE = "Hello! Please quote 500 kg of organic coconut sugar with private-label packing.";
const FOLLOW_UP = "What is the usual lead time for a first container to Jakarta?";
const REPLY = "Hi — happy to help. Lead time is about four weeks from order confirmation.";

/** browser.newContext() inherits the buyer session from test.use, so signed-out contexts must clear it. */
const SIGNED_OUT = { cookies: [], origins: [] };

/** The conversation created by the first test, reused by the later ones. */
let conversationId = "";

test.describe.configure({ mode: "serial" });

test.use({ storageState: AUTH_STATE_PATHS.buyer });

/**
 * Message bubbles live in `p.whitespace-pre-line`; asserting on the text
 * alone would also match the inbox sidebar's preview of the same message.
 */
function bubble(page: Page, content: string) {
  return page.locator("p.whitespace-pre-line").filter({ hasText: content });
}

async function openSupplierProfile(page: Page) {
  await page.goto("/en/suppliers");
  await page.getByPlaceholder("e.g. coconut sugar, teak table, batik").fill("Kelapa Sari");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: new RegExp(SUPPLIER_NAME) }).first().click();
  // Slug may carry a suffix ("kelapa-sari-organik"); only the prefix is stable.
  await expect(page).toHaveURL(/\/en\/suppliers\/kelapa-sari/);
}

async function sendMessage(page: Page, content: string) {
  await page.getByLabel("Message", { exact: true }).fill(content);
  await page.getByRole("button", { name: "Send", exact: true }).click();
}

test("buyer starts a conversation from a supplier profile", async ({ page }) => {
  await openSupplierProfile(page);
  await page.getByRole("link", { name: "Send inquiry" }).click();

  // New-thread page introduces the counterpart and refuses empty first messages.
  await expect(page.getByText(new RegExp(`starts the conversation with ${SUPPLIER_NAME}`))).toBeVisible();
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.locator("#content-error")).toBeVisible();

  await sendMessage(page, FIRST_MESSAGE);
  await expect(page).toHaveURL(/\/en\/buyer\/messages\/[^/]+$/);
  await expect(bubble(page, FIRST_MESSAGE)).toBeVisible();

  conversationId = new URL(page.url()).pathname.split("/").pop() ?? "";
  expect(conversationId).not.toBe("");
});

test("buyer sends a follow-up from the inbox without losing the page", async ({ page }) => {
  await page.goto("/en/buyer/messages");
  await page.getByRole("link", { name: new RegExp(SUPPLIER_NAME) }).click();
  await expect(page).toHaveURL(new RegExp(`/en/buyer/messages/${conversationId}$`));

  await sendMessage(page, FOLLOW_UP);
  await expect(bubble(page, FOLLOW_UP)).toBeVisible();
  // No navigation happened; the URL is still the same thread.
  await expect(page).toHaveURL(new RegExp(`/en/buyer/messages/${conversationId}$`));

  // The message survives a reload.
  await page.reload();
  await expect(bubble(page, FOLLOW_UP)).toBeVisible();
});

test("supplier sees the unread indicators on nav and inbox", async ({ browser }) => {
  const context = await browser.newContext({ storageState: AUTH_STATE_PATHS.supplier });
  const page = await context.newPage();
  try {
    await page.goto("/en/supplier/messages");

    // Workspace sidebar: Messages nav entry carries the unread count badge.
    const navMessages = page.getByRole("link", { name: /^Messages/ }).first();
    await expect(navMessages).toContainText("2");

    // Inbox list: the conversation row shows the unread badge and the preview.
    const row = page.getByRole("link", { name: new RegExp(BUYER_COMPANY) });
    await expect(row).toBeVisible();
    await expect(row.getByLabel("2 unread")).toBeVisible();
    await expect(row).toContainText(FOLLOW_UP);
  } finally {
    await context.close();
  }
});

test("supplier opens the thread, replies, and the unread badges clear", async ({ browser }) => {
  const context = await browser.newContext({ storageState: AUTH_STATE_PATHS.supplier });
  const page = await context.newPage();
  try {
    await page.goto("/en/supplier/messages");
    await page.getByRole("link", { name: new RegExp(BUYER_COMPANY) }).click();
    await expect(page).toHaveURL(new RegExp(`/en/supplier/messages/${conversationId}$`));

    // The buyer's messages are visible to the supplier.
    await expect(bubble(page, FIRST_MESSAGE)).toBeVisible();
    await expect(bubble(page, FOLLOW_UP)).toBeVisible();

    await sendMessage(page, REPLY);
    await expect(bubble(page, REPLY)).toBeVisible();

    // Opening the thread marked it read: badges disappear from nav and inbox.
    await expect(page.getByRole("link", { name: /^Messages/ }).first()).not.toContainText("2");
    await expect(page.getByLabel("2 unread")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("buyer sees the supplier reply and read receipts", async ({ page }) => {
  await page.goto(`/en/buyer/messages/${conversationId}`);
  await expect(bubble(page, REPLY)).toBeVisible();

  // Both of the buyer's own messages were opened by the supplier.
  await expect(page.getByText(/· Read/)).toHaveCount(2);
});

test("messaging the same supplier again continues the existing thread", async ({ page }) => {
  await openSupplierProfile(page);
  await page.getByRole("link", { name: "Send inquiry" }).click();

  // Redirected to the existing conversation, no duplicate row in the inbox.
  await expect(page).toHaveURL(new RegExp(`/en/buyer/messages/${conversationId}$`));
  await expect(
    page.getByRole("navigation", { name: "Conversations" }).getByRole("link", { name: new RegExp(SUPPLIER_NAME) }),
  ).toHaveCount(1);
});

test("other users and roles cannot open someone else's conversation", async ({ browser }) => {
  test.setTimeout(90_000);

  // Another buyer and another supplier each get a 404 on their own role's URL, not the thread.
  const outsiders = [
    { email: "buyer2@demo.nusasource.test", firstName: "Femke", url: `/en/buyer/messages/${conversationId}` },
    { email: "lereng-ijen@demo.nusasource.test", firstName: "Bagus", url: `/en/supplier/messages/${conversationId}` },
  ];
  for (const { email, firstName, url } of outsiders) {
    const context = await browser.newContext({ storageState: SIGNED_OUT });
    const page = await context.newPage();
    try {
      await page.goto("/en/login");
      await page.getByLabel("Work email", { exact: true }).fill(email);
      await page.getByLabel("Password", { exact: true }).fill("Demo2026!");
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      // Assert identity, not just the URL, so a wrong session fails loudly here.
      await expect(page.getByRole("heading", { level: 1 })).toContainText(firstName);

      await page.goto(url);
      await expect(page.getByText("404")).toBeVisible();
      await expect(bubble(page, FIRST_MESSAGE)).toHaveCount(0);
    } finally {
      await context.close();
    }
  }

  // Even the supplier in this conversation cannot use the buyer-scoped URL.
  const supplier = await browser.newContext({ storageState: AUTH_STATE_PATHS.supplier });
  const supplierPage = await supplier.newPage();
  try {
    await supplierPage.goto(`/en/buyer/messages/${conversationId}`);
    await expect(supplierPage).toHaveURL(/\/en\/supplier\/dashboard$/);
    await expect(bubble(supplierPage, FIRST_MESSAGE)).toHaveCount(0);
  } finally {
    await supplier.close();
  }
});

test("guests are redirected to login", async ({ browser }) => {
  const context = await browser.newContext({ storageState: SIGNED_OUT });
  const page = await context.newPage();
  try {
    await page.goto("/en/buyer/messages");
    await expect(page).toHaveURL(/\/en\/login\?next=/);
  } finally {
    await context.close();
  }
});

test("composer works on the mobile viewport @mobile", async ({ page }) => {
  // Self-contained (the mobile project runs before the desktop flow): uses
  // the seeded conversation with Kopi Lereng Ijen instead of the shared one.
  await page.goto("/en/buyer/messages");
  await page.getByRole("navigation", { name: "Conversations" }).getByRole("link").first().click();
  await sendMessage(page, "Mobile check — one more quick question about packaging.");
  await expect(bubble(page, "Mobile check — one more quick question about packaging.")).toBeVisible();
});

test("an already-open thread shows the counterpart's message without any reload @realtime", async ({
  page,
  browser,
}) => {
  test.setTimeout(60_000);

  // The supplier keeps the thread open while the buyer sends a new message.
  const supplierContext = await browser.newContext({ storageState: AUTH_STATE_PATHS.supplier });
  const supplierPage = await supplierContext.newPage();
  try {
    await supplierPage.goto(`/en/supplier/messages/${conversationId}`);
    await expect(bubble(supplierPage, FOLLOW_UP)).toBeVisible();

    const buyerPage = await page.context().newPage();
    await buyerPage.goto(`/en/buyer/messages/${conversationId}`);
    await sendMessage(buyerPage, "Realtime check — do you also ship to Surabaya?");
    await buyerPage.close();

    // The supplier's page must pick it up via the thread refresher alone:
    // no reload, no navigation on the supplier side.
    await expect(bubble(supplierPage, "Realtime check — do you also ship to Surabaya?")).toBeVisible({
      timeout: 15_000,
    });
    await expect(supplierPage).toHaveURL(new RegExp(`/en/supplier/messages/${conversationId}$`));
  } finally {
    await supplierContext.close();
  }
});
