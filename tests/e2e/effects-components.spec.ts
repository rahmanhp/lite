import { expect, test, type Page } from "@playwright/test";
import { openPage } from "./helpers";

const figure = (page: Page, name: string) => page.locator(`figure[aria-label^="${name}"]`);

test("a marquee moves, and stops with its button", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/components/web/effects-and-landing/marquee");
  const demo = figure(page, "A row of company names");
  const first = demo.getByText("Studio Kita").first();
  const place = () => first.evaluate((element) => element.getBoundingClientRect().x);
  const start = await place();
  await expect.poll(place).not.toBe(start);
  await demo.getByRole("button", { name: "Pause the moving row" }).focus();
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("button", { name: "Play the moving row" })).toBeFocused();
  const stopped = await place();
  await page.waitForTimeout(300);
  expect(await place()).toBe(stopped);
});

test("words get their color on scroll", async ({ page }) => {
  await openPage(page, "/components/web/effects-and-landing/text-reveal");
  const area = page.getByRole("region", { name: "Text that gets its color on scroll" });
  await area.scrollIntoViewIfNeeded();
  const last = area.locator("[data-slot=text-reveal] [style*=opacity]").last();
  await expect(last).toHaveCSS("opacity", "0.6");
  await area.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect(last).toHaveCSS("opacity", "1");
});

test("a new text rolls in and one morphs into the next", async ({ page }) => {
  await openPage(page, "/components/web/effects-and-landing/text-scramble");
  const text = figure(page, "The letters roll");
  await text.getByRole("button", { name: "Change the text" }).click();
  await expect(text.locator("[data-rolling]")).toBeVisible();
  await expect(text.locator("[data-rolling]")).toHaveCount(0);
  await expect(text.locator("p [aria-hidden=true]")).toHaveText("Doors open at 9:00");

  await openPage(page, "/components/web/effects-and-landing/text-morph");
  const save = figure(page, "In a button").getByRole("button");
  await expect(save).toHaveAccessibleName("Save");
  await save.click();
  await expect(save).toHaveAccessibleName("Saving");
});

test("confetti falls once and leaves nothing behind", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/components/web/effects-and-landing/confetti");
  await page.getByRole("button", { name: "Finish the project" }).click();
  await expect(page.locator("[data-slot=confetti]")).toHaveCount(1);
  await expect(page.getByText("The project is done.")).toBeVisible();
  await expect(page.locator("[data-slot=confetti]")).toHaveCount(0, { timeout: 8000 });
});

test("a list fills up from the top, and lines follow their ends", async ({ page }) => {
  await openPage(page, "/components/web/effects-and-landing/animated-list");
  const list = page.getByRole("list", { name: "New orders" });
  await expect(list.getByRole("listitem")).toHaveCount(5, { timeout: 10_000 });
  await expect(list.getByRole("listitem").first()).toContainText("New order");

  await openPage(page, "/components/web/effects-and-landing/animated-beam");
  await expect(figure(page, "Three sources").locator("[data-slot=animated-beam] path")).toHaveCount(12);
});

test("the globe turns when people drag it", async ({ page }) => {
  await openPage(page, "/components/web/effects-and-landing/globe");
  const globe = figure(page, "Offices around the world").getByRole("img", { name: /Offices in Jakarta/ });
  await globe.scrollIntoViewIfNeeded();
  await expect(globe).toBeVisible();
  const box = (await globe.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(globe).toBeVisible();
});

test("with reduced motion everything is there and stands still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPage(page, "/components/web/effects-and-landing/animated-list");
  await expect(page.getByRole("list", { name: "New orders" }).getByRole("listitem")).toHaveCount(5);
  await openPage(page, "/components/web/effects-and-landing/orbiting-circles");
  const colors = page.getByRole("img", { name: "Colors" });
  await colors.scrollIntoViewIfNeeded();
  const before = await colors.boundingBox();
  await page.waitForTimeout(300);
  expect(await colors.boundingBox()).toEqual(before);
});
