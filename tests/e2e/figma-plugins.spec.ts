import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The nine Lite Figma plugin windows, opened as files (Figma loads ui.html the same way, in an iframe).
const dir = path.join(__dirname, "../../figma-plugins");
const plugins = fs.readdirSync(dir).filter((p) => fs.existsSync(path.join(dir, p, "manifest.json")));

for (const plugin of plugins) {
  test(`${plugin}: window opens in Light and Dark without errors`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(dir, plugin, "ui.html")).href);
    await expect(page.locator("header h1")).toBeVisible();
    await expect(page.locator("footer .btn-primary")).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain("Lite Sans");
    const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.evaluate(() => document.documentElement.classList.add("figma-dark"));
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(light);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.map((v) => v.id)).toEqual([]);
    expect(errors).toEqual([]);
  });
}
