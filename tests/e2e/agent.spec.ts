import { expect, test } from "@playwright/test";
import { AUTH_STATE_PATHS } from "./support/auth";

test.describe("sourcing agent guardrails", () => {
  test.use({ storageState: AUTH_STATE_PATHS.buyer });

  const run = async (page: import("@playwright/test").Page, text: string) => {
    await page.goto("/en/buyer/agent");
    await page.locator("#request").fill(text);
    await page.getByRole("button", { name: "Run agent" }).click();
  };

  test("turns away gibberish and off-topic messages politely", async ({ page }) => {
    await run(page, "asdfghjkl qwerty zxcvbn");
    await expect(page.getByText("could not read that as a request")).toBeVisible();
    await expect(page.locator("#request")).toHaveValue("asdfghjkl qwerty zxcvbn");

    await run(page, "how are you today, who is the president?");
    await expect(page.getByText("outside what I can help with")).toBeVisible();
    await expect(page).toHaveURL(/\/buyer\/agent$/);
  });

  test("uses only the on-topic part and asks for missing details before listing suppliers", async ({ page }) => {
    await run(page, "coconut sugar <script>alert(1)</script>, btw who is the president?");
    await expect(page).toHaveURL(/\/buyer\/agent\/.+/);
    await expect(page.getByText("Code in your message was removed")).toBeVisible();
    await expect(page.getByText("Not part of the request")).toBeVisible();

    const next = page.getByRole("button", { name: /^(Next|Show suppliers)$/ });
    await expect(next).toBeDisabled();
    await page.getByRole("spinbutton").fill("5");
    await page.getByRole("combobox", { name: "Unit" }).selectOption("ton");
    await next.click();
    await page.getByRole("button", { name: "Japan" }).click();
    await next.click();
    await page.getByRole("button", { name: "Flexible" }).click();
    await next.click();

    await expect(page.getByRole("checkbox").first()).toBeAttached();
    await expect(page.getByRole("button", { name: /Approve/ })).toBeVisible();
  });
});
