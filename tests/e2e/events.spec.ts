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
  await page.goto("/projects/");
  await page.locator('[data-stop="hookline"]').scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /visit log/i }).click();
  await expect(page.locator("#event-log-panel")).toContainText("section.viewed hookline");
});

test("opening a case study from the projects page records project.opened", async ({ page }) => {
  await page.goto("/projects/");
  await page.getByRole("button", { name: /visit log/i }).click();
  await page.evaluate(() => window.addEventListener("click", (event) => event.preventDefault(), true));
  await page.locator('[data-stop="tracelite"] a.case-link').click();
  await expect(page.locator("#event-log-panel")).toContainText("project.opened tracelite");
});

test.describe("short phone", () => {
  test.use({ viewport: { width: 320, height: 568 } });

  test("the visit log button doesn't cover the hero text", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: /visit log/i });
    const availability = page.locator(".hero__availability");
    const covered = await page.evaluate(() => {
      const button = document.querySelector(".event-log__toggle")?.getBoundingClientRect();
      const text = document.querySelector(".hero__availability")?.getBoundingClientRect();
      if (!button || !text || button.width === 0) return false;
      return !(button.bottom <= text.top || button.top >= text.bottom || button.right <= text.left || button.left >= text.right);
    });
    await expect(availability).toBeVisible();
    expect(covered).toBe(false);
    await page.mouse.wheel(0, 900);
    await expect(toggle).toBeVisible();
  });
});
