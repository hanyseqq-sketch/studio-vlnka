import { expect, test } from "@playwright/test";
import { brokenImages, horizontalOverflow, settle, shot, watchProblems } from "./utils";

const PUBLIC_PAGES = ["/", "/booking", "/gallery", "/contact", "/privacy"];

test.describe("visual capture", () => {
  test("homepage: hero, every section and the full page", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/");
    await settle(page, 1200);

    await expect(page.locator("h1").first()).toBeVisible();
    await shot(page, "home-hero");

    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const steps = Math.min(9, Math.max(2, Math.ceil(height / 900)));
    for (let step = 1; step <= steps; step += 1) {
      await page.mouse.wheel(0, 900);
      await page.waitForTimeout(450);
      await shot(page, `home-scroll-${step}`);
    }

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await shot(page, "home-full", true);

    expect(problems.console).toEqual([]);
    expect(problems.page).toEqual([]);
    expect(problems.network).toEqual([]);
  });

  test("navigation: every internal link resolves", async ({ page }) => {
    await page.goto("/");
    await settle(page);

    const hrefs = await page.$$eval("a[href]", (links) =>
      Array.from(new Set(links.map((link) => link.getAttribute("href") ?? ""))).filter(
        (href) => href.startsWith("/") && !href.startsWith("/admin"),
      ),
    );

    for (const href of hrefs) {
      const response = await page.request.get(new URL(href, "http://127.0.0.1:4174").toString());
      expect(response.status(), `broken link ${href}`).toBeLessThan(400);
    }
  });

  test("booking: fill the form without submitting anything", async ({ page }) => {
    await page.goto("/booking");
    await settle(page);
    await expect(page.locator("h1")).toBeVisible();
    await shot(page, "booking-start");

    const service = page.locator("#service");
    await service.waitFor();
    await service.selectOption({ index: 1 });
    await page.waitForTimeout(800);
    await shot(page, "booking-service");

    const slot = page.locator(".time-slot").first();
    if (await slot.isVisible().catch(() => false)) {
      await slot.click();
    }

    await page.locator("#firstName").fill("Testovací");
    await page.locator("#lastName").fill("Návštěva");
    await page.locator("#email").fill("qa@example.com");
    await page.locator("#phone").fill("+420 700 000 000");
    await page.locator("#notes").fill("Automatická vizuální kontrola – neodesílat.");
    await settle(page, 300);
    await shot(page, "booking-filled");

    const overflow = await horizontalOverflow(page);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("layout: no horizontal overflow on public pages", async ({ page }) => {
    for (const path of PUBLIC_PAGES) {
      await page.goto(path);
      await settle(page, 700);
      expect(await horizontalOverflow(page), `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
    }
  });

  test("images: nothing is broken after scrolling", async ({ page }) => {
    for (const path of ["/", "/gallery"]) {
      await page.goto(path);
      await settle(page);
      for (let step = 0; step < 5; step += 1) {
        await page.mouse.wheel(0, 900);
        await page.waitForTimeout(250);
      }
      expect(await brokenImages(page), `broken images on ${path}`).toEqual([]);
    }
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("content stays visible when motion is reduced", async ({ page }) => {
    await page.goto("/");
    await settle(page);
    await shot(page, "home-reduced-motion");

    const hidden = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>(".reveal-target")).filter(
        (node) => getComputedStyle(node).opacity === "0",
      ).length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator("h1").first()).toBeVisible();
  });
});
