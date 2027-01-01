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

test("Token Export has the Lite select, for the pointer and the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(pathToFileURL(path.join(dir, "token-export", "ui.html")).href);
  await page.evaluate(() => {
    document.documentElement.classList.add("figma-dark");
    const collection = (name: string, modes: string[]) => ({
      name,
      modes: modes.map((mode) => ({ id: mode, name: mode })),
      variables: [{ name: `color/${name}`, type: "color", values: Object.fromEntries(modes.map((mode) => [mode, { kind: "color", hex: "#1955FF" }])) }],
    });
    const collections = [collection("Primitives", ["Value"]), collection("Semantic", ["Light", "Dark"]), collection("Platform", ["Web", "iOS", "macOS", "Android", "Windows"])];
    window.postMessage({ pluginMessage: { type: "collections", collections } }, "*");
  });
  const select = page.getByRole("combobox", { name: "Collection" });
  const list = page.getByRole("listbox", { name: "Collection" });
  await expect(select).toHaveText("Primitives · Value");
  await select.click();
  await expect(list.getByRole("option")).toHaveText(["Primitives · Value", "Semantic · Light and Dark", "Platform · Web, iOS, macOS, Android, Windows"]);
  const [button, menu] = [(await select.boundingBox())!, (await list.boundingBox())!];
  expect([menu.x, menu.width]).toEqual([button.x, button.width]);
  // The theme of the window, not of the system.
  expect(await list.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await page.evaluate(() => getComputedStyle(document.body).backgroundColor));
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await list.getByRole("option", { name: "Platform" }).click();
  await expect(list).toBeHidden();
  await expect(page.locator("#code")).toContainText("--color-platform");

  await select.focus();
  await page.keyboard.press("ArrowUp");
  await expect(list).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(select).toHaveText("Semantic · Light and Dark");
  await expect(page.locator("#code")).toContainText("--color-semantic");
  await page.keyboard.press("p");
  await expect(list.locator("[data-active]")).toContainText("Platform");
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await expect(select).toHaveText("Semantic · Light and Dark");
  await expect(select).toBeFocused();
});

test("two notes in a row keep a gap between them", async ({ page }) => {
  await page.goto(pathToFileURL(path.join(dir, "layer-renamer", "ui.html")).href);
  await page.evaluate(() => {
    const layer = { id: "1", name: "Frame 51", component: "Card", variant: "", state: "", parent: "", index: 1 };
    window.postMessage({ pluginMessage: { type: "layers", layers: [layer] } }, "*");
  });
  const notes = page.locator("#notes .note");
  await expect(notes).toHaveCount(2);
  const [first, second] = [(await notes.nth(0).boundingBox())!, (await notes.nth(1).boundingBox())!];
  expect(second.y - (first.y + first.height)).toBeCloseTo(8, 0);
});
