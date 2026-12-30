import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { openPage } from "./helpers";

const middle = async (target: Locator) => {
  const box = await target.boundingBox();
  if (!box) throw new Error("Not on the page");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

async function drag(page: Page, from: Locator, to: Locator) {
  await from.scrollIntoViewIfNeeded();
  const [start, end] = [await middle(from), await middle(to)];
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 12, start.y + 4, { steps: 3 });
  await page.mouse.move(end.x, end.y, { steps: 12 });
  await page.mouse.up();
}

test("a card moves to another column by dragging", { tag: "@smoke" }, async ({ page, isMobile }) => {
  test.skip(isMobile, "A phone shows one column at a time and moves cards from their menu");
  await openPage(page, "/components/web/data-and-content/kanban");
  await drag(page, page.getByText("Write the FAQ", { exact: true }), page.getByText("New header", { exact: true }));
  await expect(page.getByRole("region", { name: "In progress" }).getByText("Write the FAQ", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "To do" }).getByText("Write the FAQ", { exact: true })).toHaveCount(0);
});

test("a card moves to another column from its menu", async ({ page }) => {
  await openPage(page, "/components/web/data-and-content/kanban");
  await page.getByRole("button", { name: "Move Write the FAQ to another column" }).click();
  await page.getByRole("menuitem", { name: "In review" }).click();
  await expect(page.getByRole("region", { name: "In review" }).getByText("Write the FAQ", { exact: true })).toHaveCount(1);
});

test("a row moves with the keyboard", async ({ page }) => {
  await openPage(page, "/components/web/data-and-content/sortable-list");
  const list = page.locator("[data-device]");
  const handle = list.getByRole("button", { name: /Read the brief/ }).first();
  await handle.focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(300);
  await page.keyboard.press("Space");
  await expect(list.getByRole("listitem").nth(1)).toContainText("Read the brief");
});

test("the line between two pictures follows the pointer", async ({ page }) => {
  await openPage(page, "/components/web/data-and-content/image-compare");
  const slider = page.getByRole("slider", { name: "Compare the images" }).first();
  const box = await slider.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThan(100);
  await slider.click({ position: { x: (box?.width ?? 0) * 0.2, y: 60 } });
  await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(25);
});

test("the video plays, and its keys work", async ({ page }) => {
  await openPage(page, "/components/web/data-and-content/video-player");
  const player = page.locator("[data-slot=video-player]").first();
  const video = player.locator("video");
  await player.scrollIntoViewIfNeeded();
  await player.getByRole("button", { name: "Play" }).first().focus();
  await page.keyboard.press("m");
  await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.muted)).toBe(true);
  await page.keyboard.press("k");
  await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.currentTime)).toBeGreaterThan(0);
  await page.keyboard.press("k");
  await expect.poll(() => video.evaluate((item: HTMLVideoElement) => item.paused)).toBe(true);
});

test("a new value in the grid is typed over the old one", async ({ page }) => {
  await openPage(page, "/components/web/data-and-content/editable-grid");
  const grid = page.getByRole("grid").first();
  await grid.getByRole("gridcell", { name: "Desk lamp" }).click();
  await page.keyboard.type("Tall lamp");
  await page.keyboard.press("Enter");
  await expect(grid.getByRole("gridcell", { name: "Tall lamp" })).toBeVisible();
  await expect(grid.getByRole("gridcell", { name: "Oak shelf" })).toBeFocused();
});

test("a card is thrown off the deck", async ({ page }) => {
  await openPage(page, "/components/web/data-and-content/swipe-deck");
  const card = page.getByRole("group", { name: "Chicken soto" });
  await card.scrollIntoViewIfNeeded();
  const from = await middle(card);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 160, from.y, { steps: 8 });
  await page.mouse.up();
  await expect(card).toHaveCount(0);
  await page.locator("[data-device]").getByRole("button", { name: "Undo" }).click();
  await expect(card).toBeVisible();
});

test("the calendar steps through the months without a jump in the text", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openPage(page, "/components/web/data-and-content/event-calendar");
  const calendar = page.locator("[data-device]");
  await calendar.getByRole("button", { name: "Next: Month" }).click();
  await expect(calendar.getByRole("heading", { name: "January 2027" })).toBeVisible();
  // The server and the browser wrote the same dates.
  expect(errors).toEqual([]);
});

test("the menu of a file has no accessibility problems", async ({ page }) => {
  await openPage(page, "/components/web/data-and-content/file-manager");
  await page.getByRole("button", { name: /^Actions for/ }).first().click();
  await expect(page.getByRole("menuitem", { name: "Rename" })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include("[role=menu]").analyze();
  expect(violations).toEqual([]);
});
