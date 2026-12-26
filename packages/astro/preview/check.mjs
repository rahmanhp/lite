/**
 * Uses the parts on `/parts` in a browser: opens, types, drags and presses keys. The parity test only sees the first
 * render. `npx astro build --root packages/astro/preview && node packages/astro/preview/check.mjs`
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const DIST = process.env.DIST ?? join(import.meta.dirname, "dist");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer(async (request, response) => {
  const path = new URL(request.url, "http://x").pathname;
  const file = join(DIST, extname(path) ? path : join(path, "index.html"));
  const body = await readFile(file).catch(() => null);
  response.writeHead(body ? 200 : 404, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
});
await new Promise((done) => server.listen(0, done));
const base = `http://localhost:${server.address().port}`;

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const tests = [];
const test = (name, run) => tests.push([name, run]);
/** Waits until something is true. */
async function until(run, what, time = 2500) {
  const end = Date.now() + time;
  let last;
  while (Date.now() < end) {
    last = await run().catch((error) => error.message);
    if (last === true) return;
    await new Promise((done) => setTimeout(done, 40));
  }
  assert.fail(`${what} (${last})`);
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const shows = (page, text) => until(() => page.getByText(text, { exact: true }).first().isVisible(), `"${text}" shows`);
const hides = (page, text) => until(async () => !(await page.getByText(text, { exact: true }).first().isVisible()), `"${text}" hides`);
const focused = (page, name) => until(() => page.evaluate((name) => (document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent.trim()) === name, name), `the focus is on ${name}`);
/** The fields by name, without the ones that got a name of their own. */
const form = (page) => page.evaluate(() => Object.fromEntries([...new FormData(document.querySelector("#form"))].filter(([name]) => !/^liteds/.test(name))));
/** Collects the events of a kind from now on. */
const listen = (page, type) => page.evaluate((type) => { window.seen = []; document.addEventListener(`liteds:${type}`, (event) => window.seen.push(event.detail)); }, type);
const seen = (page) => page.evaluate(() => window.seen);

test("dialog", async (page) => {
  await button(page, "Open dialog").click();
  await shows(page, "Dialog text");
  await page.getByRole("dialog", { name: "Dialog title" }).waitFor();
  // The focus stays inside.
  for (let i = 0; i < 6; i += 1) await page.keyboard.press("Tab");
  assert.ok(await page.evaluate(() => document.activeElement.closest("[role=dialog]") !== null), "the focus left the dialog");
  // A select inside: Escape closes only that.
  await page.getByRole("combobox", { name: "Inner" }).click();
  await shows(page, "Xeno");
  await page.keyboard.press("Escape");
  await until(async () => !(await page.getByRole("option", { name: "Xeno" }).isVisible()), "the list closes");
  assert.ok(await page.getByText("Dialog text").isVisible(), "the dialog closed too");
  await page.keyboard.press("Escape");
  await hides(page, "Dialog text");
  await focused(page, "Open dialog");
  await page.evaluate(() => { document.querySelector("#dialog").liteds.open = true; });
  await shows(page, "Dialog text");
  await page.mouse.click(5, 5);
  await hides(page, "Dialog text");
  await page.evaluate(() => document.addEventListener("liteds:open-change", (event) => event.preventDefault(), { once: true }));
  await button(page, "Open dialog").click();
  assert.equal(await page.getByText("Dialog text").isVisible(), false, "preventDefault keeps it closed");
});
test("alert dialog", async (page) => {
  await button(page, "Open alert").click();
  await focused(page, "Keep");
  await page.mouse.click(5, 5);
  assert.ok(await page.getByText("For good.").isVisible());
  await button(page, "Delete").click();
  await hides(page, "For good.");
});
test("sheet and drawer", async (page) => {
  await button(page, "Open sheet").click();
  await button(page, "Close sheet").click();
  await hides(page, "Sheet title");
  await button(page, "Open drawer").click();
  await page.getByRole("link", { name: "A link in the drawer" }).click();
  await hides(page, "A link in the drawer");
});
test("popover, hover card and tooltip", async (page) => {
  await button(page, "Open popover").click();
  await focused(page, "Inside");
  await page.waitForTimeout(400);
  const [trigger, panel] = [await button(page, "Open popover").boundingBox(), await page.getByRole("dialog").boundingBox()];
  assert.ok(Math.abs(panel.y - trigger.y - trigger.height - 8) < 2 && Math.abs(panel.x - trigger.x) < 2, "the panel is 8px under its trigger");
  await page.keyboard.press("Escape");
  await until(async () => !(await button(page, "Inside").isVisible()), "the popover closes");
  await page.getByText("Hover me").hover();
  await shows(page, "Hover text");
  await page.mouse.move(2, 2);
  await hides(page, "Hover text");
  await button(page, "Has tooltip").hover();
  await until(() => page.getByRole("tooltip").isVisible(), "the tooltip shows");
  await page.keyboard.press("Escape");
  await until(async () => !(await page.getByRole("tooltip").isVisible()), "the tooltip hides");
});
test("menus", async (page) => {
  await listen(page, "select");
  await button(page, "Open menu").focus();
  await page.keyboard.press("ArrowDown");
  await focused(page, "Rename");
  await page.keyboard.press("Enter");
  await until(async () => !(await page.getByRole("menu").isVisible()), "the menu closes");
  assert.deepEqual(await seen(page), ["rename"]);
  await focused(page, "Open menu");
  await page.locator("#area").click({ button: "right" });
  await page.getByRole("menuitem", { name: "Copy it" }).click();
  await button(page, "More ways").click();
  await page.getByRole("menuitem", { name: "Save a copy" }).click();
  await until(async () => !(await page.getByRole("menuitem", { name: "Save a copy" }).isVisible()), "the menu of the split button closes");
  assert.deepEqual(await seen(page), ["rename", "Copy it", "copy"]);
});
test("select", async (page) => {
  const field = page.getByRole("combobox", { name: "City" });
  assert.equal((await field.textContent()).trim(), "Bandung");
  await field.click();
  await focused(page, "Bandung");
  await page.keyboard.press("o");
  await page.keyboard.press("Enter");
  await until(async () => (await field.textContent()).trim() === "Oslo", "Oslo is chosen");
  assert.equal((await form(page)).city, "osl");
  await page.evaluate(() => document.querySelector("#form").reset());
  await until(async () => (await field.textContent()).trim() === "Bandung", "a reset brings Bandung back");
});
test("accordion, collapsible and tabs", async (page) => {
  await button(page, "First part").click();
  await shows(page, "First answer");
  await button(page, "Second part").click();
  await shows(page, "Second answer");
  await hides(page, "First answer");
  await button(page, "Show more").click();
  await shows(page, "More text");
  await page.getByRole("tab", { name: "Tab one" }).focus();
  await page.keyboard.press("ArrowRight");
  await shows(page, "Panel two");
  await hides(page, "Panel one");
});
test("controls and the form", async (page) => {
  await page.getByText("Terms").click();
  await page.getByRole("switch", { name: "News" }).click();
  await page.getByRole("radio", { name: "Small" }).focus();
  await page.keyboard.press("ArrowDown");
  await page.getByRole("slider", { name: "Volume" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.deepEqual(await form(page), { city: "bdg", terms: "on", news: "on", size: "m", volume: "21" });
  await page.getByRole("slider", { name: "Volume" }).scrollIntoViewIfNeeded();
  const track = await page.locator("[data-slot=slider]").boundingBox();
  await page.mouse.move(track.x + track.width * 0.2, track.y + 10);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * 0.8, track.y + 10, { steps: 5 });
  await page.mouse.up();
  assert.equal((await form(page)).volume, "80");
  await button(page, "Bold").click();
  assert.equal(await button(page, "Bold").getAttribute("aria-pressed"), "true");
  await page.getByRole("radio", { name: "Right" }).click();
  assert.equal(await page.getByRole("radio", { name: "Right" }).getAttribute("aria-checked"), "true");
});
test("code field", async (page) => {
  await listen(page, "complete");
  await page.getByRole("textbox", { name: "Code" }).focus();
  await page.keyboard.type("1234");
  assert.deepEqual(await seen(page), ["1234"]);
  assert.equal(await page.locator("[data-slot=input-otp-group]").innerText().then((text) => text.replace(/\s/g, "")), "1234");
});
test("command", async (page) => {
  await listen(page, "select");
  await page.getByPlaceholder("Find").fill("ban");
  await until(async () => !(await page.getByRole("option", { name: "Apple" }).isVisible()), "Apple is filtered out");
  await page.keyboard.press("Enter");
  assert.deepEqual(await seen(page), ["Banana"]);
  await page.getByPlaceholder("Find").fill("zzz");
  await shows(page, "Nothing");
});
test("dock, chips and suggestions", async (page) => {
  await button(page, "Mail").hover();
  await until(async () => (await button(page, "Mail").boundingBox()).width > 50, "the icon grows");
  await button(page, "Mine2").click().catch(() => page.locator("[data-slot=filter-chip]").click());
  assert.equal(await page.locator("[data-slot=filter-chip]").getAttribute("aria-pressed"), "true");
  const status = page.locator("[data-slot=filter-chip-menu]");
  await status.click();
  await page.getByRole("menuitemcheckbox", { name: "Jakarta" }).click();
  await until(async () => /Jakarta/.test(await status.innerText()), "the chip names Jakarta");
  await page.getByRole("menuitemcheckbox", { name: "Oslo" }).click();
  await until(async () => /2/.test(await status.innerText()), "the chip counts two");
  await page.keyboard.press("Escape");
  await button(page, "Clear all").click();
  assert.equal(await page.locator("[data-slot=filter-chip]").getAttribute("aria-pressed"), "false");
  assert.equal((await status.innerText()).trim(), "Status");
  await listen(page, "select");
  await button(page, "Plan my week").click();
  assert.deepEqual(await seen(page), ["Plan my week"]);
});
test("floating toolbar", async (page) => {
  const text = page.getByText("Select some of these words.");
  await text.selectText();
  await until(() => page.getByRole("toolbar", { name: "Text tools" }).isVisible(), "the tools show");
  await button(page, "Bold it").click();
  assert.match(await page.evaluate(() => getSelection().toString()), /Select some/);
});
test("morphing dialog", async (page) => {
  await button(page, "Card title").click();
  await shows(page, "Only in the dialog");
  await page.waitForTimeout(500);
  const box = await page.getByRole("dialog", { name: "Card title" }).boundingBox();
  assert.ok(Math.abs(box.x + box.width / 2 - 640) < 3, `the dialog is in the middle (${JSON.stringify(box)})`);
  await page.keyboard.press("Escape");
  await hides(page, "Only in the dialog");
  await until(() => page.evaluate(() => getComputedStyle(document.querySelector("[data-slot=morphing-dialog-trigger]")).opacity === "1"), "the card is back");
});
test("resizable", async (page) => {
  const handle = page.getByRole("separator", { name: "Resize" });
  await handle.scrollIntoViewIfNeeded();
  const at = await handle.boundingBox();
  await page.mouse.move(at.x, at.y + 20);
  await page.mouse.down();
  await page.mouse.move(at.x + 100, at.y + 20, { steps: 4 });
  await page.mouse.up();
  assert.ok(Math.abs((await handle.boundingBox()).x - at.x - 100) < 3);
  await page.keyboard.press("Home");
  assert.equal(await handle.getAttribute("aria-valuenow"), "20");
});
test("navigation menu, scroll area and avatar", async (page) => {
  await button(page, "Products").click();
  await shows(page, "All parts");
  await page.keyboard.press("Escape");
  await hides(page, "All parts");
  await page.getByText("Long text").hover();
  await until(() => page.locator("[data-slot=scroll-area-scrollbar][data-orientation=vertical]").isVisible(), "the scrollbar shows");
  await until(() => page.getByText("AP", { exact: true }).isVisible(), "the initials take the place of a missing picture");
});
test("calendar, date and city", async (page) => {
  await listen(page, "select");
  await page.locator("#calendar").getByRole("button", { name: /^15 December/ }).click();
  await until(() => page.locator("#calendar [data-selected=true], #calendar [aria-selected=true]").first().innerText().then((text) => text.trim() === "15"), "the 15th is chosen");
  assert.match(await page.locator("[data-slot=date-picker]").or(page.getByRole("button", { name: /Due/ })).first().innerText(), /December 10, 2026/);
  const town = page.getByRole("combobox", { name: "Town" }).or(button(page, "Town")).first();
  await town.click();
  await page.keyboard.type("osl");
  await page.keyboard.press("Enter");
  await until(async () => /Oslo/.test((await town.inputValue().catch(() => "")) || (await town.innerText())), "Oslo is chosen");
});
test("islands with slots and functions", async (page) => {
  await listen(page, "value-change");
  await page.getByRole("spinbutton", { name: "Guests" }).or(page.getByRole("textbox", { name: "Guests" })).first().focus();
  await page.keyboard.press("ArrowUp");
  assert.deepEqual(await seen(page), [3]);
  assert.equal(await page.locator("[data-slot=sortable-list] b").first().innerText(), "Milk!");
  assert.equal(await page.getByRole("group", { name: /of 2/ }).count(), 2);
  await page.evaluate(() => document.querySelector("[data-slot=sortable-list]").closest("liteds-sortable-list").liteds.update({ renderItem: undefined, items: [{ id: "9", label: "Eggs" }] }));
  await shows(page, "Eggs");
  await page.getByRole("button", { name: "Options for Trip to Oslo" }).first().click();
  await page.getByRole("menuitem", { name: "Rename chat" }).click();
});
test("toast", async (page) => {
  await page.evaluate(() => { document.querySelector("#toast").liteds.open = true; });
  const toast = page.locator("[data-slot=toast-viewport]").getByText("All good");
  await until(() => toast.isVisible(), "the toast shows");
  await button(page, "Close toast").click();
  await until(async () => (await toast.count()) === 0, "the toast hides");
});

const only = process.argv[2];
let failed = 0;
for (const [name, run] of tests) {
  if (only && !name.includes(only)) continue;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(4000);
  await page.goto(`${base}/parts`);
  try {
    await run(page);
    assert.deepEqual(errors, []);
    console.log(`✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`✗ ${name}: ${error.message.split("\n").slice(0, 6).join(" | ")} ${error.stack.match(/check\.mjs:\d+/)?.[0] ?? ""} ${errors.join(" | ")}`);
  }
  await page.close();
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
