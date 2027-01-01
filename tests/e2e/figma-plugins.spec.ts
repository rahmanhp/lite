import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The ten Lite Figma plugin windows, opened as files (Figma loads ui.html the same way, in an iframe).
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

test.describe("Font Switcher", () => {
  const fonts = ["Inter", "Lite Sans"].map((family) => ({ family, styles: ["Regular", "SemiBold", "Bold", "ExtraBold"] }));
  const used = [
    { family: "Aeonik", available: false, texts: { 1: 1 }, instances: 0, styles: [{ name: "Regular", count: 1 }], textStyles: 0, variables: [] },
    { family: "Inter", available: true, texts: { 1: 3, 2: 1 }, instances: 1, styles: [{ name: "Semi Bold", count: 3 }, { name: "Black", count: 2 }], textStyles: 1, variables: [] },
  ];
  const frames = [{ name: "Pricing", page: "Home", pageId: "1" }, { name: "Footer", page: "Home", pageId: "1" }];
  const text = (id: string, frame: number, words: string, style: string, kind = 1, inside = false, family = "Inter") => ({ id, frame, text: words, inside, uses: [{ family, style, kind }] });
  const texts = [
    text("a", 0, "Price per month", "Semi Bold"),
    text("b", 0, "A very long text that can never fit on one line of this small window", "Black"),
    text("c", 0, "Styled", "Semi Bold", 2),
    text("d", 1, "Contact", "Black"),
    text("e", 1, "Button", "Semi Bold", 1, true),
    text("f", 1, "Old font", "Regular", 1, false, "Aeonik"),
  ];

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(pathToFileURL(path.join(dir, "font-switcher", "ui.html")).href);
    await page.evaluate(() => {
      const sent: unknown[] = [];
      Object.assign(window, { sent });
      // The window talks to itself here, so keep only what it would send to Figma.
      window.addEventListener("message", (e) => {
        if (["check", "switch", "show"].includes(e.data.pluginMessage?.type)) sent.push(e.data.pluginMessage);
      });
    });
  });
  type Page = import("@playwright/test").Page;
  const last = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { sent: unknown[] }).sent.at(-1)));
  const post = (page: Page, message: object) => page.evaluate((m) => window.postMessage({ pluginMessage: m }, "*"), message);
  const clean = async (page: Page) => expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  const scanned = async (page: Page) => {
    await post(page, { type: "fonts", used, families: fonts, checked: 6, scan: 1 });
    await post(page, { type: "texts", scan: 1, frames, texts, done: true });
  };

  test("switches every text of a font, and asks for a style it can't match", async ({ page }) => {
    await post(page, { type: "pages", pages: [{ id: "1", name: "Home", current: true }, { id: "2", name: "Archive", current: false }] });
    await page.getByRole("button", { name: "Pages" }).click();
    await page.getByRole("checkbox", { name: "Archive" }).uncheck();
    await expect(page.locator("#page-count")).toHaveText("1 of 2 pages");
    await page.getByRole("button", { name: "Check text" }).click();
    await last(page).toMatchObject({ type: "check", mode: "switch", scope: "pages", pages: ["1"] });
    await scanned(page);
    // The font this computer doesn't have comes first.
    await expect(page.locator("#font-list li").first()).toContainText("Not installed");
    await clean(page);
    await page.locator("#font-list").getByRole("button", { name: /^Inter/ }).click();
    await page.getByRole("button", { name: "Continue with 5 texts" }).click();
    const to = page.getByRole("combobox", { name: "To" });
    await to.click();
    await to.pressSequentially("lite");
    await page.keyboard.press("Enter");
    await expect(to).toHaveValue("Lite Sans");
    await expect(page.getByRole("combobox", { name: "Semi Bold" })).toHaveText("SemiBold");
    const go = page.locator("#go");
    await expect(go).toBeDisabled();
    // Scrolling closes an open list, so scroll first.
    await page.locator("main").evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.getByRole("combobox", { name: "Black" }).click();
    await page.getByRole("option", { name: "ExtraBold" }).click();
    await page.getByRole("checkbox", { name: "Text styles" }).uncheck();
    await expect(go).toHaveText("Switch 3 texts");
    await clean(page);
    await go.click();
    await last(page).toEqual({
      type: "switch",
      from: ["Inter"],
      to: "Lite Sans",
      styles: { "Semi Bold": "SemiBold", Black: "ExtraBold" },
      include: { styles: false, variables: true, library: false, instances: false, unlink: false },
      only: null,
    });
    const list = [{ id: "9", text: "Price", why: "Uses a library style or variable" }];
    await post(page, { type: "result", result: { mode: "switch", changed: 3, textStyles: 0, variables: 0, followed: 0, instances: 1, left: 1, failed: 0, list, stopped: false, broken: false, saved: true } });
    await expect(page.locator("#result-total")).toHaveText("3");
    await expect(page.getByRole("button", { name: /Price/ })).toBeVisible();
    await clean(page);
  });

  test("switches only the ticked texts and leaves text styles alone", async ({ page, isMobile }) => {
    await scanned(page);
    await page.locator("#find").fill("price");
    await expect(page.locator("#font-list li")).toHaveText([/Inter.*1 text with “price”/]);
    await page.locator("#font-list button").click();
    // The search goes on in the texts of the font.
    await expect(page.locator("#tree .text-line")).toHaveCount(1);
    await page.locator("#search").fill("");
    await expect(page.locator("#tree .text-line")).toHaveCount(5);
    const long = page.locator('[data-show="b"] .name');
    // A phone lays a page without a viewport tag out wider; Figma's window never is.
    if (!isMobile) {
      expect(await long.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    }
    await clean(page);

    await page.locator('[data-show="d"]').click();
    await last(page).toEqual({ type: "show", id: "d" });

    await page.getByRole("button", { name: "Select none" }).click();
    await expect(page.locator("#go")).toBeDisabled();
    await page.getByRole("checkbox", { name: "Pricing" }).check();
    expect(await page.getByRole("checkbox", { name: "Home" }).evaluate((el: HTMLInputElement) => el.indeterminate)).toBe(true);
    await expect(page.locator("#go")).toHaveText("Continue with 3 texts");
    await page.getByRole("button", { name: "Semi Bold 3" }).click();
    await expect(page.locator("#picked")).toHaveText("2 of 3 ticked");
    await page.getByRole("button", { name: "Continue with 2 texts" }).click();
    await expect(page.getByRole("checkbox", { name: /Text styles/ })).toHaveCount(0);
    await expect(page.getByRole("checkbox", { name: /style or variable/ })).toBeChecked();
    await page.getByRole("combobox", { name: "To" }).click();
    await page.getByRole("option", { name: "Lite Sans" }).click();
    await page.getByRole("button", { name: "Switch 2 texts" }).click();
    await last(page).toEqual({
      type: "switch",
      from: ["Inter"],
      to: "Lite Sans",
      styles: { "Semi Bold": "SemiBold" },
      include: { styles: false, variables: false, library: false, instances: true, unlink: true },
      only: ["a", "c"],
    });
  });

  test("shows the fonts themselves, before and after", async ({ page }) => {
    await page.evaluate(() => window.addEventListener("message", (e) => e.data.pluginMessage?.sample && Object.assign(window, { asked: e.data.pluginMessage })));
    const asked = () => page.evaluate(() => (window as unknown as { asked?: { ask: number; sample: object } }).asked);
    const shape = (width: number) => ({ width, height: 30, paths: [{ d: "M0 0 L9 0 L9 9 Z", evenodd: false }] });
    await scanned(page);
    await post(page, { type: "sample", scan: 1, family: "Inter", shape: shape(30) });
    await post(page, { type: "sample", scan: 1, family: "Aeonik", shape: null });
    await expect(page.locator("#font-list .tile svg")).toHaveCount(1);
    await expect(page.locator("#font-list .tile.none")).toHaveCount(1);
    await page.locator('#font-list [data-id="Inter"]').click();
    await page.locator("#go").click();
    await expect.poll(asked).toMatchObject({ sample: { text: "Price per month", from: { family: "Inter", style: "Semi Bold" }, to: null } });
    await post(page, { type: "preview", ask: (await asked())!.ask, from: shape(600), to: null });
    await expect(page.locator("#new")).toHaveText("Pick a font to see the change.");
    await page.getByRole("combobox", { name: "To" }).click();
    await page.getByRole("option", { name: "Lite Sans" }).click();
    await expect.poll(asked).toMatchObject({ sample: { to: { family: "Lite Sans", style: "SemiBold" } } });
    await post(page, { type: "preview", ask: (await asked())!.ask, from: shape(600), to: shape(300) });
    await expect(page.getByRole("img", { name: "“Price per month” in Lite Sans SemiBold" })).toBeVisible();
    // Long words shrink to fit, both by the same amount.
    const [old, next] = await Promise.all(["#old", "#new"].map(async (id) => (await page.locator(`${id} svg`).boundingBox())!.width));
    expect(old).toBeLessThanOrEqual((await page.locator("#old").boundingBox())!.width + 1);
    expect(old / next).toBeCloseTo(2, 1);
    await clean(page);
  });

  test("switches several fonts at once, and skips the one they change to", async ({ page }) => {
    await post(page, { type: "fonts", used: [...used, { ...used[0], family: "Lite Sans", available: true }], families: fonts, checked: 7, scan: 1 });
    await post(page, { type: "texts", scan: 1, frames, texts: [...texts, text("g", 1, "Right already", "Regular", 1, false, "Lite Sans")], done: true });
    await expect(page.locator("#go")).toBeDisabled();
    await page.getByRole("checkbox", { name: "Inter" }).check();
    await page.getByRole("checkbox", { name: "Aeonik" }).check();
    await expect(page.locator("#font-picked")).toHaveText("2 of 3 ticked");
    await expect(page.locator("#go")).toHaveText("Continue with 2 fonts");
    await page.getByRole("button", { name: "Select all" }).click();
    await clean(page);
    await page.getByRole("button", { name: "Continue with 3 fonts" }).click();
    await expect(page.locator("#tree .text-line")).toHaveCount(7);
    await expect(page.locator('[data-show="f"]')).toContainText("Aeonik Regular");
    await clean(page);
    await page.getByRole("button", { name: "Continue with 7 texts" }).click();
    await page.getByRole("combobox", { name: "To" }).click();
    await page.getByRole("option", { name: "Lite Sans" }).click();
    await expect(page.locator("#from")).toHaveText("Aeonik, Inter");
    await expect(page.locator("#facts")).toContainText("Text that is in Lite Sans already stays as it is.");
    // Scrolling closes an open list, so scroll first.
    await page.locator("main").evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.getByRole("combobox", { name: "Black" }).click();
    await page.getByRole("option", { name: "ExtraBold" }).click();
    await clean(page);
    await page.getByRole("button", { name: "Switch 5 texts" }).click();
    await last(page).toEqual({
      type: "switch",
      from: ["Aeonik", "Inter"],
      to: "Lite Sans",
      styles: { Regular: "Regular", "Semi Bold": "SemiBold", Black: "ExtraBold" },
      include: { styles: true, variables: true, library: false, instances: false, unlink: false },
      only: null,
    });
  });

  test("redraws old letters, from the start to the result", async ({ page }) => {
    await post(page, { type: "pages", pages: [{ id: "1", name: "Home", current: true }] });
    await expect(page.locator("#place")).toContainText("Home");
    await page.getByRole("button", { name: "Selection" }).click();
    await expect(page.locator("#place")).toContainText("Nothing selected");
    await expect(page.locator("#go")).toBeDisabled();
    await post(page, { type: "selection", count: 2, font: "" });
    await expect(page.locator("#place")).toContainText("2 layers");
    await page.getByRole("button", { name: /^Redraw text/ }).click();
    await clean(page);
    await page.locator("#go").click();
    await last(page).toMatchObject({ type: "check", mode: "redraw", scope: "selection" });
    const shape = { width: 90, height: 30, paths: [{ d: "M0 0 L9 0 L9 9 Z", evenodd: false }] };
    const sample = { text: "Price", font: { family: "Inter", style: "Bold" }, now: shape };
    const found = { checked: 9, fonts: [{ family: "Inter", style: "Bold", texts: 2, instances: 0 }], sample, unsure: 0, missing: { texts: 1, fonts: ["Aeonik Regular"] } };
    await post(page, { type: "stale", found, after: shape });
    await post(page, { type: "sample", scan: 0, family: "Inter", shape });
    await expect(page.locator("#stale-list .tile svg")).toHaveCount(1);
    await expect(page.locator("#stale-new svg")).toBeVisible();
    await expect(page.locator("#notes")).toContainText("Aeonik Regular");
    await clean(page);
    await page.getByRole("button", { name: "Redraw 2 texts" }).click();
    const result = { mode: "redraw", changed: 2, textStyles: 0, variables: 0, followed: 0, instances: 0, left: 0, failed: 0, list: [], stopped: false, broken: false, saved: true };
    await post(page, { type: "result", result });
    await expect(page.locator("#result-new svg")).toBeVisible();
    await clean(page);
    await page.getByRole("button", { name: "Back to start" }).click();
    await page.locator("#go").click();
    await post(page, { type: "stale", found: { ...found, fonts: [], sample: null, missing: { texts: 0, fonts: [] } }, after: null });
    await expect(page.locator("#empty")).toContainText("Nothing to redraw");
    await clean(page);
  });

  test("starts from the font of the selected text", async ({ page }) => {
    await post(page, { type: "selection", count: 1, font: "Inter" });
    await page.getByRole("button", { name: /Find text in Inter/ }).click();
    await last(page).toMatchObject({ type: "check", scope: "page" });
    await scanned(page);
    await expect(page.locator("#family")).toHaveText("Inter");
    await page.getByRole("button", { name: "Back" }).click();
    await expect(page.locator("#font-list li")).toHaveCount(2);
  });
});
