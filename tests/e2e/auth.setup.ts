import { test } from "@playwright/test";
import { AUTH_STATE_PATHS, loginAs, saveAuthState, type E2eRole } from "./support/auth";

for (const role of ["buyer", "supplier"] as const satisfies readonly E2eRole[]) {
  test(`authenticate demo ${role} and save storage state`, async ({ page }) => {
    await loginAs(page, role);
    const saved = await saveAuthState(page, role);
    test.info().annotations.push({ type: "storage-state", description: saved });
  });
}

test("storage state files are written for both roles", async () => {
  const fs = await import("node:fs");
  for (const role of ["buyer", "supplier"] as const) {
    if (!fs.existsSync(AUTH_STATE_PATHS[role])) {
      throw new Error(`Missing auth storage state for ${role}: ${AUTH_STATE_PATHS[role]}`);
    }
  }
});
