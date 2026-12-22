import { expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

export type E2eRole = "buyer" | "supplier";

export const DEMO_ACCOUNTS: Record<
  E2eRole,
  { email: string; password: string; dashboardPath: string }
> = {
  buyer: {
    email: "buyer@demo.nusasource.test",
    password: "Demo2026!",
    dashboardPath: "/en/buyer/dashboard",
  },
  supplier: {
    email: "supplier@demo.nusasource.test",
    password: "Demo2026!",
    dashboardPath: "/en/supplier/dashboard",
  },
};

export const AUTH_STATE_PATHS: Record<E2eRole, string> = {
  buyer: path.join(process.cwd(), "test-results", ".auth", "buyer.json"),
  supplier: path.join(process.cwd(), "test-results", ".auth", "supplier.json"),
};

/**
 * Signs in through the real login form and waits for the role dashboard.
 * This also exercises the login UI path rather than bypassing it.
 */
export async function loginAs(page: Page, role: E2eRole): Promise<void> {
  const account = DEMO_ACCOUNTS[role];

  await page.goto("/en/login");
  await page.getByLabel("Work email", { exact: true }).fill(account.email);
  await page.getByLabel("Password", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

  const dashboardPath = account.dashboardPath.replace(/^\/en/, "/(en|id)").replace(/\//g, "\\/");
  await expect(page).toHaveURL(new RegExp(`${dashboardPath}$`));
  await expect(page.getByRole("main")).toBeVisible();
}

/** Persists the signed-in browser state for tests that reuse a role session. */
export async function saveAuthState(page: Page, role: E2eRole): Promise<string> {
  const statePath = AUTH_STATE_PATHS[role];
  mkdirSync(path.dirname(statePath), { recursive: true });
  await page.context().storageState({ path: statePath });
  return statePath;
}
