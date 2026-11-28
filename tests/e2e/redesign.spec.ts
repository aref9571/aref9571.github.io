import { test, expect } from "@playwright/test";

test.describe("education", () => {
  test("has no intro sentence and a full grade list behind a button", async ({ page }) => {
    await page.goto("/education/");
    await expect(page.locator("main")).not.toContainText("Grades as they are on my transcripts");
    const toggle = page.getByText("Show all grades");
    await expect(toggle).toBeVisible();
    await expect(page.locator(".all-grades table")).toHaveCount(2);
    await expect(page.locator(".all-grades table").first()).toBeHidden();
    await toggle.click();
    await expect(page.locator(".all-grades table").first()).toBeVisible();
    await expect(page.locator(".all-grades table").nth(0).locator("tbody tr")).toHaveCount(16);
    await expect(page.locator(".all-grades table").nth(1).locator("tbody tr")).toHaveCount(12);
    await expect(page.locator(".all-grades")).toContainText("Operating Systems");
    await expect(page.locator(".all-grades")).toContainText("Probability and Mathematical Statistics");
  });
});

test.describe("home tiles", () => {
  test("show four tiles with a picture each, about and contact merged", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page.locator(".tiles a").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(["/projects/", "/experience/", "/education/", "/about/"]);
    await expect(page.locator(".tiles a img")).toHaveCount(4);
    const loaded = await page.locator(".tiles a img").evaluateAll((images) =>
      Promise.all(images.map((image) => (image as HTMLImageElement).decode().then(() => (image as HTMLImageElement).naturalWidth))),
    );
    expect(Math.min(...loaded)).toBeGreaterThan(100);
  });
});

test.describe("about", () => {
  test("has no 200 OK label", async ({ page }) => {
    await page.goto("/about/");
    await expect(page.locator("main")).not.toContainText("200 OK");
  });

  test("route map shows one stop at a time when clicked", async ({ page }) => {
    await page.goto("/about/");
    const stops = page.getByRole("tab");
    await expect(stops).toHaveCount(4);
    await stops.filter({ hasText: "Oulu" }).click();
    await expect(page.getByRole("tabpanel")).toContainText("Erasmus");
    await expect(page.getByRole("tabpanel")).toHaveCount(1);
    await page.keyboard.press("ArrowRight");
    await expect(stops.filter({ hasText: "Istanbul" })).toBeFocused();
    await expect(page.getByRole("tabpanel")).toContainText("Arel");
  });

  test("skill explorer lists the projects that use a skill", async ({ page }) => {
    await page.goto("/about/");
    await page.getByRole("button", { name: "FastAPI", exact: true }).click();
    const result = page.locator("[data-skill-result]");
    await expect(result).toContainText("HookLine");
    await expect(result).toContainText("Waste Sorting Vision");
    await expect(result).not.toContainText("TraceLite Insights");
  });

  test("copy email button copies the address", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/about/");
    await page.getByRole("button", { name: /copy email/i }).click();
    await expect(page.getByRole("button", { name: /copied/i })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("aref.hosseini.9571@gmail.com");
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("shows every route stop and every skill group", async ({ page }) => {
      await page.goto("/about/");
      for (const place of ["Tehran", "Ventspils", "Oulu", "Istanbul"]) {
        await expect(page.locator(".route-panels")).toContainText(place);
      }
      await expect(page.locator(".skills-explorer")).toContainText("Testcontainers");
    });
  });
});

test.describe("project demos", () => {
  test("every demo lists its steps", async ({ page }) => {
    await page.goto("/projects/");
    const counts = await page.locator("[data-scene-mount]").evaluateAll((mounts) =>
      mounts.map((mount) => mount.parentElement?.querySelectorAll(".scene-steps li").length ?? 0),
    );
    expect(counts).toHaveLength(6);
    expect(Math.min(...counts)).toBeGreaterThanOrEqual(4);
  });

  test.describe("with motion", () => {
    test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });

    test("steps light up as you scroll through a demo", async ({ page }) => {
      await page.goto("/projects/");
      const stop = page.locator('[data-stop="hookline"]');
      await stop.scrollIntoViewIfNeeded();
      await page.mouse.wheel(0, 900);
      await expect(stop.locator(".scene-steps li[data-active]")).not.toHaveCount(0);
      await page.mouse.wheel(0, 1200);
      await expect(stop.locator(".scene-steps li").last()).toHaveAttribute("data-active", "");
    });
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("marks every step as reached", async ({ page }) => {
      await page.goto("/projects/");
      const inactive = page.locator(".scene-steps li:not([data-active])");
      await expect(inactive).toHaveCount(0);
    });
  });
});

test.describe("data center hero", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });

  test("hovering a rack pulls it out and clicking it opens the project", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    const label = page.locator("[data-hero-graph] a.graph-label", { hasText: "HookLine" });
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    await page.locator("[data-hero-graph] .hero-graph__stage").hover({ position: { x: 8, y: 8 } });
    await label.hover();
    await expect(page.locator("[data-hero-graph] .hero-graph__stage")).toHaveAttribute("data-active-rack", "hookline");
    await label.click();
    await expect(page).toHaveURL(/\/work\/hookline\/$/);
  });
});
