import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const slugs = ["tracelite", "hookline", "jobtrackr", "waste-sorting", "tracelite-insights", "maks"];
const sections = ["#work", "#experience", "#build-log", "#about", "#contact"];

test("work lists the six case studies in order", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.locator("#work [data-stop] a.case-link").evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  expect(hrefs).toEqual(slugs.map((slug) => `/work/${slug}/`));
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every section and contact link is visible", async ({ page }) => {
    await page.goto("/");
    for (const id of sections) {
      await expect(page.locator(id)).toBeVisible();
    }
    await expect(page.locator("#contact a[href^='mailto:']")).toBeVisible();
    await expect(page.locator("#build-log")).toContainText("8.5 / 10");
  });
});

test.describe("small phone", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("has no horizontal scroll", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("shows name and contact on the first screen", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(page.locator(".hero a[href^='mailto:']")).toBeInViewport();
  });
});

test("has no serious accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );
  expect(serious.map((violation) => violation.id)).toEqual([]);
});
