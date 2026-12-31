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

test("long output scrolls under floating bars that take no room", async ({ page, isMobile }) => {
  test.skip(isMobile, "A touch screen keeps the bars of the browser, which float already.");
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(pathToFileURL(path.join(dir, "token-export", "ui.html")).href);
  await page.evaluate(() => {
    const variables = Array.from({ length: 60 }, (_, i) => ({ name: `color/a-long-name-for-a-role-${i}`, type: "color", values: { 1: { kind: "color", hex: "#1955FF" } } }));
    window.postMessage({ pluginMessage: { type: "collections", collections: [{ name: "Color", modes: [{ id: "1", name: "Light" }], variables }] } }, "*");
  });
  const code = page.locator("#code");
  await expect(code).toContainText("role-59");
  // No room taken by a bar of the browser: only the border is left between the two sizes.
  expect(await code.evaluate((el: HTMLElement) => [el.offsetWidth - el.clientWidth, el.offsetHeight - el.clientHeight])).toEqual([2, 2]);
  await code.hover();
  for (const axis of ["x", "y"]) await expect(page.locator(`[data-scroll-bar="${axis}"]`)).toHaveAttribute("data-on", "");
  await page.mouse.wheel(0, 200);
  await expect.poll(() => code.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
});
