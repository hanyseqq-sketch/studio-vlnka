import { defineConfig } from "@playwright/test";

/**
 * Browser QA runs against the production build served by the Express app.
 * It is meant for CI (ubuntu-latest) or a machine with a working browser:
 * this project's sandbox is Alpine/musl, where Playwright's browser cannot run.
 */
const viewports = [
  { name: "desktop-1920", width: 1920, height: 1080, mobile: false },
  { name: "laptop-1440", width: 1440, height: 900, mobile: false },
  { name: "tablet-768", width: 768, height: 1024, mobile: true },
  { name: "mobile-390", width: 390, height: 844, mobile: true },
];

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:4174",
    trace: "retain-on-failure",
    video: "off",
    screenshot: "only-on-failure",
    ...(process.env.PW_CHROMIUM_PATH
      ? {
          launchOptions: {
            executablePath: process.env.PW_CHROMIUM_PATH,
            args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
          },
        }
      : {}),
  },
  webServer: {
    command: "PORT=4174 DB_PATH=./data/e2e.db ALLOWED_ORIGIN=http://127.0.0.1:4174 npm start",
    url: "http://127.0.0.1:4174/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: viewports.map((viewport) => ({
    name: viewport.name,
    use: {
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: viewport.mobile,
      hasTouch: viewport.mobile,
      deviceScaleFactor: 1,
    },
  })),
});
