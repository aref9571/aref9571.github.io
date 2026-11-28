import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const limits = {
  beforeHero: Number(process.env.BUDGET_BEFORE_HERO ?? 120 * 1024),
  hero: Number(process.env.BUDGET_HERO ?? 200 * 1024),
};

const assetsDir = "dist/_astro";
const gzipped = (text) => gzipSync(text, { level: 9 }).length;
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

const chunks = readdirSync(assetsDir).filter((name) => name.endsWith(".js"));
const heroChunks = chunks.filter((name) => name.startsWith("projectGraph"));
const otherChunks = chunks.filter((name) => !heroChunks.includes(name));

const inlineScripts = [...readFileSync("dist/index.html", "utf8").matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
  .map((match) => match[1])
  .join("\n");

const beforeHero =
  otherChunks.reduce((total, name) => total + gzipped(readFileSync(join(assetsDir, name))), 0) + gzipped(inlineScripts);
const hero = heroChunks.reduce((total, name) => total + gzipped(readFileSync(join(assetsDir, name))), 0);

console.log(`JavaScript before the hero: ${kb(beforeHero)} gzipped (limit ${kb(limits.beforeHero)})`);
console.log(`3D hero chunk: ${kb(hero)} gzipped (limit ${kb(limits.hero)})`);

const failures = [];
if (beforeHero > limits.beforeHero) failures.push("JavaScript before the hero is over budget");
if (hero > limits.hero) failures.push("3D hero chunk is over budget");
if (heroChunks.length === 0) failures.push("no 3D hero chunk found; check the chunk name");

if (failures.length > 0) {
  failures.forEach((failure) => console.error(failure));
  process.exit(1);
}
