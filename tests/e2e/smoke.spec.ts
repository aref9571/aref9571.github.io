import { test, expect } from "@playwright/test";

test("home shows name and contact", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aref Hosseini");
  await expect(page.locator('a[href="mailto:aref.hosseini.9571@gmail.com"]').first()).toBeVisible();
  await expect(page.locator('a[href="/cv.pdf"]').first()).toBeVisible();
});

test("the CV link serves a PDF", async ({ request }) => {
  const response = await request.get("/cv.pdf");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("pdf");
});

test("unknown pages get the custom 404 page", async ({ page }) => {
  await page.goto("/no-such-page/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("404");
});
