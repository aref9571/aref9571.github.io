import { test, expect } from "@playwright/test";

test("home shows name and contact", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aref Hosseini");
  await expect(page.locator('a[href="mailto:aref.hosseini.9571@gmail.com"]').first()).toBeVisible();
  await expect(page.locator('a[href="/cv.pdf"]').first()).toBeVisible();
});
