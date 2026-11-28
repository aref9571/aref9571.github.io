import { test, expect } from "@playwright/test";

const projects = [
  { slug: "tracelite", title: "TraceLite" },
  { slug: "hookline", title: "HookLine" },
  { slug: "jobtrackr", title: "JobTrackr API" },
  { slug: "waste-sorting", title: "Waste Sorting Vision" },
  { slug: "tracelite-insights", title: "TraceLite Insights" },
  { slug: "maks", title: "Maks wallet" },
];

for (const [index, project] of projects.entries()) {
  test(`${project.slug} case study has title, back link and next link`, async ({ page }) => {
    await page.goto(`/work/${project.slug}/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
    await expect(page.locator('a[href="/projects/"]').first()).toBeVisible();
    const next = projects[(index + 1) % projects.length];
    await expect(page.locator(`a.next-project[href="/work/${next.slug}/"]`)).toBeVisible();
  });
}

test("case study sections appear in the agreed order", async ({ page }) => {
  await page.goto("/work/hookline/");
  const headings = await page.locator("article h2").allTextContents();
  expect(headings).toEqual(["Demo", "What it does", "Architecture", "The hard part", "Decisions", "Testing", "Next"]);
});

test("a missing demo shows a placeholder and loads no video", async ({ page }) => {
  const videoRequests: string[] = [];
  page.on("request", (request) => {
    if (/\.(mp4|webm)$/.test(request.url())) videoRequests.push(request.url());
  });
  await page.goto("/work/tracelite/");
  await expect(page.locator("#demo")).toContainText("Demo coming soon");
  await expect(page.locator("#demo video")).toHaveCount(0);
  expect(videoRequests).toEqual([]);
});

test.describe("case study on a small phone", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  for (const project of projects) {
    test(`${project.slug} has no horizontal scroll`, async ({ page }) => {
      await page.goto(`/work/${project.slug}/`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
