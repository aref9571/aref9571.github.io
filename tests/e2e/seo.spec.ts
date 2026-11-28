import { test, expect } from "@playwright/test";

test("the social preview image exists", async ({ page, request }) => {
  await page.goto("/");
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  const path = new URL(image ?? "").pathname;
  const response = await request.get(path);
  expect(response.status()).toBe(200);
});

test("the sitemap lists every page", async ({ request }) => {
  const body = await (await request.get("/sitemap.xml")).text();
  expect(body.match(/<loc>/g)).toHaveLength(11);
  expect(body).toContain("https://aref9571.github.io/education/");
  expect(body).toContain("https://aref9571.github.io/work/maks/");
});

test("the home page describes Aref as a Person", async ({ page }) => {
  await page.goto("/");
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(json ?? "{}");
  expect(data["@type"]).toBe("Person");
  expect(data.sameAs).toContain("https://github.com/aref9571");
});

test("the home page description doesn't promise demos before they exist", async ({ page }) => {
  await page.goto("/");
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  await page.goto("/projects/");
  const demoPages = await page.locator("main a", { hasText: "Watch demo" }).count();
  if (demoPages === 0) expect(description).not.toMatch(/demo/i);
});
