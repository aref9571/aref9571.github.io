import { describe, expect, it } from "vitest";
import { projectsUsing } from "../../src/lib/skills";

const projects = [
  { slug: "hookline", title: "HookLine", stack: ["Python 3.12", "FastAPI", "PostgreSQL 17"] },
  { slug: "tracelite", title: "TraceLite", stack: ["Java 21", "Spring Boot 3.5", "PostgreSQL 17"] },
  { slug: "insights", title: "TraceLite Insights", stack: ["Python 3.12", "DuckDB"] },
];

describe("projectsUsing", () => {
  it("matches a skill with or without a version number", () => {
    expect(projectsUsing("PostgreSQL", projects).map((project) => project.slug)).toEqual(["hookline", "tracelite"]);
    expect(projectsUsing("FastAPI", projects).map((project) => project.slug)).toEqual(["hookline"]);
  });

  it("does not match a skill hidden inside a longer name", () => {
    expect(projectsUsing("SQL", projects)).toEqual([]);
    expect(projectsUsing("Spring", projects)).toEqual([]);
  });
});
