import { test, expect } from "@playwright/test";

test("visit log opens with Enter and closes with Escape", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /visit log/i });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#event-log-panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#event-log-panel")).toBeHidden();
  await expect(toggle).toBeFocused();
});

test("scrolling to a project records a section.viewed event", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-stop="hookline"]').scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /visit log/i }).click();
  await expect(page.locator("#event-log-panel")).toContainText("section.viewed hookline");
});

test("opening a case study from the home page records project.opened", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /visit log/i }).click();
  await page.locator('[data-stop="tracelite"] a.case-link').dispatchEvent("pointerdown");
  await expect(page.locator("#event-log-panel")).toContainText("project.opened tracelite");
});
