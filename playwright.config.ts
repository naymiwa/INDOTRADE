import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";
import {
  assertTestDatabaseUrl,
  getE2eBaseUrl,
  getE2eDatabaseUrl,
  getE2ePort,
} from "./tests/e2e/support/env";

const { url: testDatabaseUrl } = assertTestDatabaseUrl(getE2eDatabaseUrl());
const baseURL = getE2eBaseUrl();
const port = getE2ePort();

// Pass the isolated test database and force deterministic offline AI mode to the app server.
const serverEnv: Record<string, string> = {};
for (const [key, value] of Object.entries(process.env)) {
  if (value !== undefined) serverEnv[key] = value;
}
serverEnv.DATABASE_URL = testDatabaseUrl;
serverEnv.ANTHROPIC_API_KEY = "";
serverEnv.NEXT_PUBLIC_APP_URL = baseURL;
serverEnv.NEXT_DIST_DIR = ".next-e2e";

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./test-results",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "chromium-desktop",
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: "chromium-mobile",
      dependencies: ["setup"],
      use: { ...devices["Pixel 7"] },
      grep: /@mobile/,
    },
  ],
  webServer: {
    command: `pnpm exec next dev --hostname 127.0.0.1 --port ${port}`,
    url: `${baseURL}/en`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: serverEnv,
  },
});
