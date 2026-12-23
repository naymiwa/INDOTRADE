import { expect, test } from "@playwright/test";
import { DEMO_ACCOUNTS, loginAs } from "./support/auth";

const SESSION_COOKIE = "nusasource_session";

async function submitLogin(page: import("@playwright/test").Page, email: string, password: string) {
  await page.getByLabel("Work email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

test.describe("authentication", () => {
  test("demo buyer can sign in and reaches the buyer dashboard", async ({ page, context }) => {
    await page.goto("/en/login");
    await expect(page.getByRole("heading", { level: 1, name: "Sign in to NusaSource" })).toBeVisible();

    await submitLogin(page, DEMO_ACCOUNTS.buyer.email, DEMO_ACCOUNTS.buyer.password);

    await expect(page).toHaveURL(/\/en\/buyer\/dashboard$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome back");
    await expect(page.getByRole("button", { name: "Account menu" })).toBeVisible();
    const sessionCookie = (await context.cookies()).find((cookie) => cookie.name === SESSION_COOKIE);
    expect(sessionCookie?.value).toBeTruthy();
  });

  test("demo supplier can sign in and reaches the supplier dashboard", async ({ page, context }) => {
    await page.goto("/en/login");
    await submitLogin(page, DEMO_ACCOUNTS.supplier.email, DEMO_ACCOUNTS.supplier.password);

    await expect(page).toHaveURL(/\/en\/supplier\/dashboard$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome back");
    await expect(page.getByRole("heading", { name: "Profile completion" })).toBeVisible();
    const sessionCookie = (await context.cookies()).find((cookie) => cookie.name === SESSION_COOKIE);
    expect(sessionCookie?.value).toBeTruthy();
  });

  test("signed-in user gets back to the dashboard from the public site @mobile", async ({ page }) => {
    await loginAs(page, "buyer");
    await page.goto("/en");
    await page.getByRole("banner").getByRole("link", { name: "Dashboard", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/buyer\/dashboard$/);
  });

  test("sign-in panel cross-fades product photos behind its text", async ({ page }) => {
    await page.goto("/en/login");
    const active = page.getByTestId("auth-slideshow").locator('img[data-active="true"]');
    await expect(page.getByRole("heading", { name: "Source from Indonesia with clear information" })).toBeInViewport();
    await expect(page.getByTestId("auth-slideshow").locator("img")).toHaveCount(3);
    const first = await active.getAttribute("src");
    await expect.poll(() => active.getAttribute("src"), { timeout: 8000 }).not.toBe(first);
  });

  test("invalid credentials are rejected without creating a session", async ({ page, context }) => {
    await page.goto("/en/login");
    await submitLogin(page, DEMO_ACCOUNTS.buyer.email, "WrongPassword123");

    await expect(
      page.getByRole("alert").filter({ hasText: "Email or password is incorrect." }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/en\/login$/);
    expect((await context.cookies()).some((cookie) => cookie.name === SESSION_COOKIE)).toBe(false);

    await page.goto("/en/buyer/dashboard");
    await expect(page).toHaveURL(/\/en\/login\?next=/);
  });

  test("empty login submission shows field validation errors", async ({ page, context }) => {
    await page.goto("/en/login");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();

    await expect(page.getByText("This field is required.")).toHaveCount(2);
    await expect(page.getByLabel("Work email", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(page).toHaveURL(/\/en\/login$/);
    expect((await context.cookies()).some((cookie) => cookie.name === SESSION_COOKIE)).toBe(false);
  });

  test("unauthenticated protected routes redirect to login with a return path", async ({ page }) => {
    for (const path of ["/en/buyer/rfqs?status=DRAFT", "/en/supplier/rfqs"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/en\/login\?next=/);
      expect(new URL(page.url()).searchParams.get("next")).toBe(path);
    }
  });

  test("login honors the return path from a protected route", async ({ page }) => {
    const target = "/en/buyer/rfqs?status=DRAFT";

    await page.goto(target);
    await expect(page).toHaveURL(/\/en\/login\?next=/);
    expect(new URL(page.url()).searchParams.get("next")).toBe(target);

    await submitLogin(page, DEMO_ACCOUNTS.buyer.email, DEMO_ACCOUNTS.buyer.password);
    await expect(page).toHaveURL(/\/en\/buyer\/rfqs\?status=DRAFT$/);
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("sign out clears the session and re-protects routes", async ({ page, context }) => {
    await loginAs(page, "buyer");

    await page.getByRole("button", { name: "Account menu" }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();

    await expect(page).toHaveURL(/\/en\/?$/);
    await expect
      .poll(async () => (await context.cookies()).some((cookie) => cookie.name === SESSION_COOKIE))
      .toBe(false);

    await page.goto("/en/buyer/dashboard");
    await expect(page).toHaveURL(/\/en\/login\?next=/);
  });
});
