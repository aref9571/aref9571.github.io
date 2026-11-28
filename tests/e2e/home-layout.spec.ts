import { test, expect } from "@playwright/test";

test.describe("desktop", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("puts the intro and the 3D room side by side on the first screen", async ({ page }) => {
    await page.goto("/");
    const intro = await page.locator(".hero-layout .hero").boundingBox();
    const room = await page.locator(".hero-layout [data-hero-graph]").boundingBox();
    expect(intro && room).toBeTruthy();
    expect(room!.x).toBeGreaterThan(intro!.x + intro!.width - 1);
    expect(room!.y).toBeLessThan(800);
    await expect(page.locator("main")).not.toContainText("Selected work");
  });

  test("shows the four section cards in one row under an Explore heading", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: "Explore" })).toBeVisible();
    const tops = await page.locator(".tiles > li").evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
    const heights = await page.locator(".tiles > li").evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().height)));
    expect(new Set(heights).size).toBe(1);
  });
});

test("card previews show what is inside each section", async ({ page }) => {
  await page.goto("/");
  const projects = page.locator('.tiles a[href="/projects/"] .tile__preview');
  for (const name of ["TraceLite", "HookLine", "JobTrackr API", "Waste Sorting Vision", "TraceLite Insights", "Maks wallet"]) {
    await expect(projects).toContainText(name);
  }
  await expect(page.locator('.tiles a[href="/experience/"] .tile__preview')).toContainText("Istanbul Arel University");
  const education = page.locator('.tiles a[href="/education/"] .tile__preview');
  await expect(education).toContainText("8.5");
  await expect(education).toContainText("4.42");
  const about = page.locator('.tiles a[href="/about/"] .tile__preview');
  for (const place of ["Tehran", "Ventspils", "Oulu", "Istanbul"]) {
    await expect(about).toContainText(place);
  }
});
