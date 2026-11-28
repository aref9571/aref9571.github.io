import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const seriousViolations = async (page: import("@playwright/test").Page) => {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? "")).map((violation) => violation.id);
};

test.describe("live 3D graph", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });

  test("keeps its text alternative and hides the canvas from screen readers", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator("[data-hero-graph] .graph-labels")).toHaveAttribute("role", "group");
    await expect(page.getByRole("img", { name: /A small data center/ })).toBeAttached();
  });

  test("labels are at least 44px tall and are not clipped", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    const heights = await page.locator("[data-hero-graph] a.graph-label").evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    await expect(page.locator("[data-hero-graph] .graph-labels")).toHaveCSS("overflow", "visible");
  });

  test("passes the accessibility scan while live", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
  });

  test("stops and falls back to the still image when the window gets narrow", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    await page.setViewportSize({ width: 800, height: 800 });
    await expect(page.locator("[data-hero-graph] canvas")).toHaveCount(0);
    await expect(page.locator("[data-hero-graph] img")).toBeVisible();
  });
});

test.describe("switching to reduced motion mid-visit", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });

  test("finishes every scene and hides the moving dot", async ({ page }) => {
    await page.goto("/projects/");
    await expect(page.locator("[data-request-dot]")).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("[data-request-dot]")).toBeHidden();
    const states = await page.locator("[data-scene-mount]").evaluateAll((mounts) => mounts.map((mount) => mount.getAttribute("data-scene-state")));
    expect(new Set(states)).toEqual(new Set(["final"]));
  });

  test("stops the 3D graph", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-hero-graph]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-hero-graph] canvas")).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("[data-hero-graph] canvas")).toHaveCount(0);
  });
});

test("case study pages pass the accessibility scan", async ({ page }) => {
  for (const slug of ["tracelite", "maks"]) {
    await page.goto(`/work/${slug}/`);
    expect(await seriousViolations(page), slug).toEqual([]);
  }
});

test("More on GitHub links are at least 44px tall", async ({ page }) => {
  await page.goto("/projects/");
  const heights = await page.locator(".more li a").evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
});

test("visit log adds new entries without rebuilding old ones", async ({ page }) => {
  await page.goto("/projects/");
  await page.getByRole("button", { name: /visit log/i }).click();
  await expect(page.locator("[data-event-list] li").first()).toBeAttached();
  await page.locator("[data-event-list] li").last().evaluate((item) => item.setAttribute("data-marked", ""));
  await page.locator('[data-stop="maks"]').scrollIntoViewIfNeeded();
  await expect(page.locator("[data-event-list] li")).not.toHaveCount(1);
  await expect(page.locator("[data-event-list] li[data-marked]")).toHaveCount(1);
});

test("visit log records links opened with the keyboard", async ({ page }) => {
  await page.goto("/projects/");
  await page.evaluate(() => window.addEventListener("click", (event) => event.preventDefault(), true));
  await page.locator('[data-stop="hookline"] a.case-link').focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /visit log/i }).click();
  await expect(page.locator("#event-log-panel")).toContainText("project.opened hookline");
});

test.describe("small phone", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("shows the CV button on the first screen", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero a[href='/cv.pdf']")).toBeInViewport();
  });
});
