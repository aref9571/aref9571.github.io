import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { chromium } from "@playwright/test";

const types = { ".html": "text/html", ".js": "text/javascript" };
const roots = { "/three/": "node_modules/three/", "/": "scripts/tiles/" };

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const [prefix, root] = Object.entries(roots).find(([start]) => url.pathname.startsWith(start)) ?? [];
  try {
    const body = await readFile(join(root, url.pathname.slice(prefix.length)));
    response.writeHead(200, { "Content-Type": types[extname(url.pathname)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end();
  }
});

await new Promise((resolve) => server.listen(8766, resolve));
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 800, height: 500 } });

for (const name of ["projects", "experience", "education", "about"]) {
  await page.goto(`http://localhost:8766/render.html?scene=${name}`);
  await page.waitForFunction(() => window.done === true);
  await page.locator("canvas").screenshot({ path: `public/tiles/${name}.png`, omitBackground: true });
  console.log(`rendered public/tiles/${name}.png`);
}

await browser.close();
server.close();
