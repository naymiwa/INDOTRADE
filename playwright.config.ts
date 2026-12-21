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

// Slow Playwright's browser actions so runs are easier to follow; override with E2E_SLOW_MO=0 for full speed.
const slowMo = Number(process.env.E2E_SLOW_MO ?? 150);
if (!Number.isFinite(slowMo) || slowMo < 0) {
  throw new Error(`Invalid E2E_SLOW_MO "${process.env.E2E_SLOW_MO}": expected a non-negative number of milliseconds.`);
}

// Pass the isolated test database and force deterministic offline AI mode to the app server.
const serverEnv: Record<string, string> = {};
for (const [key, value] of Object.entries(process.env)) {
  if (value !== undefined) serverEnv[key] = value;
}
serverEnv.DATABASE_URL = testDatabaseUrl;
serverEnv.GEMINI_API_KEY = "";
serverEnv.GOOGLE_API_KEY = "";
serverEnv.ANTHROPIC_API_KEY = "";
serverEnv.XAI_API_KEY = "";
serverEnv.GROK_API_KEY = "";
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
    launchOptions: { slowMo },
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
    // Always start a fresh server so stale DB pools cannot survive the test-database reset above.
    reuseExistingServer: false,
    timeout: 120_000,
    env: serverEnv,
  },
});
