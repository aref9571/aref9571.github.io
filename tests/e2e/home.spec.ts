import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = ["/", "/projects/", "/experience/", "/education/", "/about/"];
const tiles = ["/projects/", "/experience/", "/education/", "/about/", "/about/#contact"];

test("home page has one tile for each section", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.locator(".tiles a").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(hrefs).toEqual(tiles);
});

test("home page has no project scroll line", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-scene-mount]")).toHaveCount(0);
  await expect(page.locator("[data-request-dot]")).toHaveCount(0);
});

test("projects page lists the six case studies in order", async ({ page }) => {
  await page.goto("/projects/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
  const hrefs = await page.locator("[data-stop] a.case-link").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(hrefs).toEqual(
    ["tracelite", "hookline", "jobtrackr", "waste-sorting", "tracelite-insights", "maks"].map((slug) => `/work/${slug}/`),
  );
});

test("the menu marks the page you are on", async ({ page }) => {
  for (const path of pages.slice(1)) {
    await page.goto(path);
    await expect(page.locator(`header nav a[href="${path}"]`)).toHaveAttribute("aria-current", "page");
  }
});

test("each section page has its own heading and content", async ({ page }) => {
  await page.goto("/experience/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Experience");
  await expect(page.locator("main")).toContainText("Istanbul Arel University");
  await page.goto("/education/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Education");
  await expect(page.locator("main")).toContainText("8.5 / 10");
  await page.goto("/about/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("About");
  await expect(page.locator("#contact a[href^='mailto:']")).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every page shows its content and the menu works", async ({ page }) => {
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("header nav a")).toHaveCount(5);
    }
  });
});

test.describe("small phone", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("no page scrolls sideways", async ({ page }) => {
    for (const path of pages) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });

  test("shows name and contact on the first screen", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(page.locator(".hero a[href^='mailto:']")).toBeInViewport();
  });
});

test("no page has serious accessibility violations", async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""));
    expect(serious.map((violation) => violation.id), path).toEqual([]);
  }
});
