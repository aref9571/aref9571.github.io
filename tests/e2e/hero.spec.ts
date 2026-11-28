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
    await page.locator("[data-hero-graph] .hero-graph__stage").hover({ position: { x: 8, y: 8 } });
    await page.locator("[data-hero-graph] a.graph-label", { hasText: "HookLine" }).click();
    await expect(page).toHaveURL(/\/work\/hookline\/$/);
  });

  for (const width of [390, 320]) {
    test(`rack labels don't overlap at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
      await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
      await page.waitForTimeout(300);
      const boxes = await page.locator("[data-hero-graph] a.graph-label").evaluateAll((links) => links.map((link) => link.getBoundingClientRect()));
      const overlapping = boxes.flatMap((a, i) =>
        boxes.slice(i + 1).filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom),
      );
      expect(overlapping).toHaveLength(0);
    });
  }
});

test.describe("phone with touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "no-preference", hasTouch: true, isMobile: true });

  test("runs the 3D scene and opens a project when a rack label is tapped", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    await page.locator("[data-hero-graph] a.graph-label", { hasText: "HookLine" }).tap();
    await expect(page).toHaveURL(/\/work\/hookline\/$/);
  });
});

test.describe("desktop with reduced motion", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });

  test("shows the still image with working project links and never loads three.js", async ({ page }) => {
    const scripts = collectScripts(page);
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-hero-graph] img[alt^=\"A small data center\"]")).toBeVisible();
    await expect(page.locator("[data-hero-graph] .map-links a")).toHaveCount(6);
    await expect(page.locator("[data-hero-graph] .map-links a").first()).toBeVisible();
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
