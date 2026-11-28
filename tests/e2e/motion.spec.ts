import { test, expect } from "@playwright/test";

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every scene shows its final state and nothing is animated", async ({ page }) => {
    await page.goto("/projects/");
    await page.waitForLoadState("networkidle");
    const states = await page.locator("[data-scene-mount]").evaluateAll((mounts) =>
      mounts.map((mount) => mount.getAttribute("data-scene-state")),
    );
    expect(states).toHaveLength(6);
    expect(new Set(states)).toEqual(new Set(["final"]));
    await expect(page.locator("[data-anim][style]")).toHaveCount(0);
    await expect(page.locator("[data-request-dot]")).toBeHidden();
  });

  test("does not download the animation library", async ({ page }) => {
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(request.url());
    });
    await page.goto("/projects/");
    await page.waitForLoadState("networkidle");
    const bodies = await Promise.all(
      scripts.map((url) => page.request.get(url).then((response) => response.text())),
    );
    expect(bodies.some((body) => body.includes("ScrollTrigger"))).toBe(false);
  });
});

test.describe("full motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("scenes wait below the fold and play when scrolled into view", async ({ page }) => {
    await page.goto("/projects/");
    const hookline = page.locator('[data-scene="hookline"]').first();
    await expect(hookline).toHaveAttribute("data-scene-state", "ready");
    await hookline.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 300);
    await expect(hookline).toHaveAttribute("data-scene-state", /playing|final/);
  });

  test("the request dot is shown on the line", async ({ page }) => {
    await page.goto("/projects/");
    await expect(page.locator("[data-request-dot]")).toBeVisible();
  });
});
