import { describe, expect, it } from "vitest";
import { resolveDemo } from "../../src/lib/demo";

const exists = (files: string[]) => (path: string) => files.includes(path);

describe("resolveDemo", () => {
  it("returns no video when the front matter has no demo", () => {
    expect(resolveDemo({}, exists([])).video).toBeUndefined();
  });

  it("returns no video when the demo file is missing", () => {
    const result = resolveDemo({ demo: "/demos/hookline.mp4", poster: "/demos/hookline.jpg" }, exists([]));
    expect(result).toEqual({});
  });

  it("keeps only the files that exist", () => {
    const result = resolveDemo(
      { demo: "/demos/hookline.mp4", poster: "/demos/hookline.jpg", captions: "/demos/hookline.vtt" },
      exists(["/demos/hookline.mp4", "/demos/hookline.vtt"]),
    );
    expect(result).toEqual({ video: "/demos/hookline.mp4", captions: "/demos/hookline.vtt" });
  });
});
