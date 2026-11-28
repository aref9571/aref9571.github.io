import { test, expect, type Page } from "@playwright/test";

async function threeWasLoaded(page: Page, scripts: string[]) {
  const bodies = await Promise.all(scripts.map((url) => page.request.get(url).then((response) => response.text())));
  return bodies.some((body) => body.includes("WebGLRenderer"));
}

function collectScripts(page: Page) {
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(request.url());
  });
  return scripts;
}

test.describe("desktop with motion", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });

  test("renders the interactive graph with a link for every project", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    await expect(page.locator("[data-hero-graph] a.graph-label")).toHaveCount(6);
    const still = await page.locator("[data-hero-graph] img").boundingBox();
    expect(still?.width ?? 0).toBeLessThanOrEqual(1);
  });

  test("clicking a project in the graph opens its case study", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    await page.locator("[data-hero-graph]").hover({ position: { x: 8, y: 8 } });
    await page.locator("[data-hero-graph] a.graph-label", { hasText: "HookLine" }).click();
    await expect(page).toHaveURL(/\/work\/hookline\/$/);
  });
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "no-preference" });

  test("shows the still image and never loads three.js", async ({ page }) => {
    const scripts = collectScripts(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-hero-graph] img[alt^=\"A small data center\"]")).toBeAttached();
    await expect(page.locator("[data-hero-graph] canvas")).toHaveCount(0);
    expect(await threeWasLoaded(page, scripts)).toBe(false);
  });
});

test.describe("desktop with reduced motion", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });

  test("shows the still image and never loads three.js", async ({ page }) => {
    const scripts = collectScripts(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-hero-graph] img[alt^=\"A small data center\"]")).toBeVisible();
    await expect(page.locator("[data-hero-graph] canvas")).toHaveCount(0);
    expect(await threeWasLoaded(page, scripts)).toBe(false);
  });
});

test.describe("touch screen at desktop width", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference", hasTouch: true });

  test("vertical swipes over the graph still scroll the page", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    const touchAction = await page.locator("[data-hero-graph] .graph-labels").evaluate((element) => getComputedStyle(element).touchAction);
    expect(touchAction).toBe("pan-y");
  });
});
