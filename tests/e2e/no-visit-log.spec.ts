import { test, expect } from "@playwright/test";

for (const path of ["/", "/projects/", "/about/", "/work/hookline/"]) {
  test(`${path} has no visit log`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("[data-event-log]")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /visit log/i })).toHaveCount(0);
  });
}
