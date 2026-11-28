import { existsSync } from "node:fs";
import { join } from "node:path";

export function publicFileExists(path: string): boolean {
  return existsSync(join("public", path));
}
