import { test, type Page } from "@playwright/test";

export const SHOTS = "test-results/screenshots";

export interface PageProblems {
  console: string[];
  page: string[];
  network: string[];
}

/** Collects JavaScript, rendering and network problems for a page. */
export function watchProblems(page: Page): PageProblems {
  const problems: PageProblems = { console: [], page: [], network: [] };
  page.on("console", (message) => {
    if (message.type() === "error") problems.console.push(message.text());
  });
  page.on("pageerror", (error) => problems.page.push(error.message));
  page.on("requestfailed", (request) => {
    problems.network.push(`${request.method()} ${request.url()} ${request.failure()?.errorText ?? ""}`.trim());
  });
  page.on("response", (response) => {
    if (response.status() >= 400) problems.network.push(`${response.status()} ${response.url()}`);
  });
  return problems;
}

/** Screenshot named after the running project (viewport) and the scene. */
export async function shot(page: Page, name: string, fullPage = false) {
  const project = test.info().project.name;
  await page.screenshot({
    path: `${SHOTS}/${project}-${name}.png`,
    fullPage,
    animations: "disabled",
  });
}

/** Waits for fonts, the first paint and the entrance animations. */
export async function settle(page: Page, ms = 900) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(ms);
}

/** Images that finished loading but have no pixels (broken sources). */
export async function brokenImages(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.images)
      .filter((image) => image.complete && image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src),
  );
}

export async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}
