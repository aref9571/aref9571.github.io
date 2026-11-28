import { test, expect } from "@playwright/test";

test("project preview lists names without language labels", async ({ page }) => {
  await page.goto("/");
  const preview = page.locator('.tiles a[href="/projects/"] .tile__preview');
  await expect(preview).toContainText("TraceLite");
  await expect(preview).not.toContainText("Python");
  await expect(preview).not.toContainText("Java");
});

test("education preview uses modest grade sizes in separate rows", async ({ page }) => {
  await page.goto("/");
  const rows = page.locator('.tiles a[href="/education/"] .preview-grades li');
  await expect(rows).toHaveCount(3);
  const sizes = await page.locator('.tiles a[href="/education/"] .preview-grades__value').evaluateAll((values) =>
    values.map((value) => parseFloat(getComputedStyle(value).fontSize)),
  );
  expect(Math.max(...sizes)).toBeLessThanOrEqual(20);
  const tops = await rows.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(3);
});

test.describe("desktop smooth scrolling", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });

  test("is on for the projects page", async ({ page }) => {
    await page.goto("/projects/");
    await expect(page.locator("html")).toHaveClass(/lenis/);
  });

  test("each project needs at most one screen of scrolling", async ({ page }) => {
    await page.goto("/projects/");
    await expect(page.locator("html")).toHaveClass(/motion/);
    const heights = await page.locator(".project-stop").evaluateAll((stops) => stops.map((stop) => stop.getBoundingClientRect().height));
    expect(Math.max(...heights)).toBeLessThanOrEqual(800 * 1.05);
  });
});

test.describe("reduced motion", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });

  test("keeps native scrolling", async ({ page }) => {
    await page.goto("/projects/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
  });
});
