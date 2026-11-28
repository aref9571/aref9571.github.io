import { test, expect } from "@playwright/test";

const withVideo = ["tracelite", "hookline", "waste-sorting"];

test.describe("demo videos", () => {
  for (const slug of withVideo) {
    test(`${slug} has a captions track that loads`, async ({ page, request }) => {
      await page.goto(`/work/${slug}/`);
      const src = await page.locator('#demo video track[kind="captions"]').getAttribute("src");
      expect(src).toBeTruthy();
      const response = await request.get(src ?? "");
      expect(response.status()).toBe(200);
      expect(await response.text()).toContain("WEBVTT");
    });

    test(`${slug} has a text version of the video`, async ({ page }) => {
      await page.goto(`/work/${slug}/`);
      const items = page.locator("#demo .video-text li");
      expect(await items.count()).toBeGreaterThanOrEqual(10);
    });
  }

  test("a timestamp in the text version jumps the video there", async ({ page }) => {
    await page.goto("/work/hookline/");
    await page.getByText("Text version of the video").click();
    await page.locator("#demo .video-text button", { hasText: "1:04" }).click();
    const time = await page.locator("#demo video").evaluate((video) => (video as HTMLVideoElement).currentTime);
    expect(time).toBeGreaterThanOrEqual(63);
    expect(time).toBeLessThanOrEqual(65);
  });
});

test.describe("hero copy", () => {
  test("has no all-caps label and no arrow glyphs", async ({ page }) => {
    await page.goto("/");
    const uppercase = await page.locator(".hero-layout *").evaluateAll((elements) =>
      elements.filter((element) => getComputedStyle(element).textTransform === "uppercase").length,
    );
    expect(uppercase).toBe(0);
    await expect(page.locator(".hero-layout")).not.toContainText("→");
  });
});

test.describe("home link", () => {
  test("is the first menu item and marks the home page", async ({ page }) => {
    await page.goto("/");
    const first = page.locator("header nav a").first();
    await expect(first).toHaveText("Home");
    await expect(first).toHaveAttribute("href", "/");
    await expect(first).toHaveAttribute("aria-current", "page");
    await page.goto("/projects/");
    await expect(page.locator("header nav a").first()).not.toHaveAttribute("aria-current", "page");
  });
});

test.describe("3D project map", () => {
  test.use({ viewport: { width: 390, height: 420 }, reducedMotion: "no-preference", hasTouch: true, isMobile: true });

  test("waits until it is scrolled into view before loading", async ({ page }) => {
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(request.url());
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    await expect(page.locator("[data-hero-graph] canvas")).toHaveCount(0);
    const before = await Promise.all(scripts.map((url) => page.request.get(url).then((response) => response.text())));
    expect(before.some((body) => body.includes("WebGLRenderer"))).toBe(false);
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
  });
});
