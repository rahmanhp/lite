// Pictures of the gallery on the web: node shot.mjs <folder> [names] [light|dark|both]
import { createServer } from "node:http";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { extname, join } from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const [out = "shots", names = "", theme = "both"] = process.argv.slice(2);
const root = join(import.meta.dirname, "dist/web");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".ttf": "font/ttf", ".png": "image/png" };
const server = createServer((request, response) => {
  const path = join(root, decodeURIComponent(new URL(request.url, "http://x").pathname));
  const file = extname(path) && existsSync(path) ? path : join(root, "index.html");
  response.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
  response.end(readFileSync(file));
}).listen(0);
await new Promise((resolve) => server.once("listening", resolve));
const { port } = server.address();
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH });
await Promise.all(
  names.split("+").flatMap((group) =>
    (theme === "both" ? ["light", "dark"] : [theme]).map(async (mode) => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      // The example pictures come from the site: here from its folder, so a new one shows before it is online.
      await page.route("https://litedesignsystem.vercel.app/demo/*", (route) => route.fulfill({ path: join(import.meta.dirname, "../../../public/demo", new URL(route.request().url()).pathname.slice(6)) }));
      page.on("console", (message) => ["error", "warning"].includes(message.type()) && console.log(group.slice(0, 20), message.type(), message.text().slice(0, 300)));
      page.on("pageerror", (error) => console.log(group.slice(0, 20), "PAGE", error.message.slice(0, 400)));
      await page.goto(`http://localhost:${port}/?show=${group.split("@")[0]}&theme=${mode}`);
      await page.waitForTimeout(1500);
      // `dialog@Rename project` taps that text first.
      const tap = group.split("@")[1];
      if (tap) {
        await page.getByText(tap, { exact: true }).first().click({ delay: tap.startsWith("Press") ? 700 : 0 });
        await page.waitForTimeout(700);
        await page.screenshot({ path: join(out, `${group.split("@")[0]}-open-${mode}.png`) });
        return page.close();
      }
      const height = await page.evaluate(() => Math.max(...[...document.querySelectorAll("div")].map((el) => el.scrollHeight)));
      await page.setViewportSize({ width: 390, height: Math.min(height, 6000) });
      await page.waitForTimeout(400);
      await page.screenshot({ path: join(out, `${group.split(",")[0]}-${mode}.png`) });
      await page.close();
    }),
  ),
);
await browser.close();
server.close();
