import { expect, test } from "@playwright/test";

test("home shows the hero, navigation and working call to action", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");

  await expect(page.locator("h1").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Objednat se|Objednat termín|Rezervovat termín|Rezervace termínu|Book an appointment|Reserve your visit/ }).first()).toBeVisible();
  await expect(page.locator("main img").first()).toBeVisible();

  expect(errors).toEqual([]);
});

test("booking page is reachable and does not overflow horizontally", async ({ page }) => {
  await page.goto("/booking");
  await expect(page.locator("h1")).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("scrolling down reveals content instead of leaving it hidden", async ({ page }) => {
  await page.goto("/");
  const before = await page.locator(".reveal-target.is-revealed").count();

  for (let step = 0; step < 6; step += 1) {
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(250);
  }

  const after = await page.locator(".reveal-target.is-revealed").count();
  expect(after).toBeGreaterThan(before);
});
