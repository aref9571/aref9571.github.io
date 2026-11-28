import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe("colour tokens", () => {
  it("keeps raw colour values out of everything except tokens.css", () => {
    const offenders = filesUnder("src")
      .filter((file) => !file.endsWith("tokens.css"))
      .filter((file) => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });
});
