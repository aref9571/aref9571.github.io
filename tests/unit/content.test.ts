import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const projectDir = "src/content/projects";
const expectedOrder = ["tracelite", "hookline", "jobtrackr", "waste-sorting", "tracelite-insights", "maks"];
const requiredHeadings = ["What it does", "Architecture", "The hard part", "Decisions", "Testing", "Next"];

function readProjects() {
  return readdirSync(projectDir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => {
      const text = readFileSync(join(projectDir, name), "utf8");
      const order = Number(/^order:\s*(\d+)/m.exec(text)?.[1]);
      const slug = name.replace(/\.md$/, "");
      return { slug, text, order };
    });
}

describe("project content", () => {
  it("has six projects in the agreed order", () => {
    const slugs = readProjects()
      .sort((a, b) => a.order - b.order)
      .map((project) => project.slug);
    expect(slugs).toEqual(expectedOrder);
  });

  it("gives every case study the six sections in order", () => {
    for (const project of readProjects()) {
      const headings = [...project.text.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
      expect(headings, project.slug).toEqual(requiredHeadings);
    }
  });
});

describe("private data", () => {
  it("keeps phone numbers and birth dates out of content and data", () => {
    const files = [
      ...readdirSync(projectDir).map((name) => join(projectDir, name)),
      ...readdirSync("src/data").map((name) => join("src/data", name)),
    ];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toMatch(/\+371|27 856 180|11\.11\.1995|Petera/);
    }
  });
});

describe("figures", () => {
  it("repeats every figure from the facts box in the case study text", () => {
    for (const project of readProjects()) {
      const tests = /^tests:\s*(.+)$/m.exec(project.text)?.[1] ?? "";
      const body = project.text.split(/^---$/m).slice(2).join("---");
      for (const figure of (tests.match(/\d{3,}/g) ?? []).filter((value) => !/^20\d\d$/.test(value))) {
        expect(body, `${project.slug} ${figure}`).toContain(figure);
      }
    }
  });
});
