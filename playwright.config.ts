import { defineConfig, devices } from "@playwright/test";

/**
 * Browser checks run against the production build served by the Express app.
 * They are meant for CI (or a machine with a working browser), not for the
 * Alpine-on-Android sandbox where the browser binary cannot run.
 */
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:4174",
    trace: "on-first-retry",
  },
  webServer: {
    command: "PORT=4174 DB_PATH=./data/e2e.db ALLOWED_ORIGIN=http://127.0.0.1:4174 npm start",
    url: "http://127.0.0.1:4174/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
