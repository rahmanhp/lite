import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { openPage } from "./helpers";

const figure = (page: Page, name: string) => page.getByRole("figure", { name });
/** Checks an open layer, which the page-wide test never sees. */
async function expectNoIssues(page: Page, selector: string) {
  await page.waitForTimeout(500);
  const { violations } = await new AxeBuilder({ page }).include(selector).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
}

test("a lightbox opens, turns, zooms and gives the focus back", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/components/web/overlays/lightbox");
  const opener = page.getByRole("button", { name: "Open Hills at dawn" });
  await opener.click();
  const viewer = page.getByRole("dialog", { name: "Pictures" });
  await expect(viewer).toContainText("1 of 4");
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByRole("img", { name: "Hills at noon" })).toBeVisible();
  await expectNoIssues(page, "[data-slot=lightbox]");
  await viewer.getByRole("button", { name: "Zoom in" }).click();
  await expect(viewer.getByRole("button", { name: "Zoom out" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(opener).toBeFocused();
});

test("a tour lights each part and ends", async ({ page }) => {
  await openPage(page, "/components/web/overlays/coachmark");
  const start = page.getByRole("button", { name: "Start the tour" });
  await start.click();
  const card = page.getByRole("dialog");
  await expect(card).toContainText("Find anything");
  await expectNoIssues(page, "[data-slot=coachmark]");
  await card.getByRole("button", { name: "Next" }).click();
  await expect(card).toContainText("2 of 3");
  // The light is around the button of the second step.
  await expect(async () => {
    const [light, target] = [await page.locator("[data-slot=coachmark-light]").boundingBox(), await page.locator("#tour-create").boundingBox()];
    expect(Math.abs((light?.x ?? 0) + 6 - (target?.x ?? 99))).toBeLessThan(2);
  }).toPass();
  await card.getByRole("button", { name: "Next" }).click();
  await card.getByRole("button", { name: "Done" }).click();
  await expect(page.getByText("You finished the tour.")).toBeVisible();
  await expect(start).toBeFocused();
});

test("a card morphs into a dialog and back", async ({ page }) => {
  await openPage(page, "/components/web/overlays/morphing-dialog");
  const card = page.getByRole("button", { name: /Hills at dawn/ });
  await card.click();
  const dialog = page.getByRole("dialog", { name: "Hills at dawn" });
  await expect(dialog.getByText("Leave before four")).toBeVisible();
  await expectNoIssues(page, "[data-slot=morphing-dialog-content]");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(card).toBeFocused();
});

test("selected text brings up the tools", async ({ page }) => {
  await openPage(page, "/components/web/actions/floating-toolbar");
  const text = figure(page, "Select a few words").locator("p[role=textbox]");
  await text.scrollIntoViewIfNeeded();
  await text.dblclick({ position: { x: 60, y: 34 } });
  const bar = page.getByRole("toolbar", { name: "Text tools" });
  await expect(bar).toBeVisible();
  await bar.getByRole("button", { name: "Bold" }).click();
  await expect(bar.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/^Selected: \w+/)).toBeVisible();
  await expectNoIssues(page, "[data-slot=floating-toolbar]");
});

test("a swipe shows the actions, and a full one runs the outer", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/components/web/actions/swipe-row");
  const list = page.getByRole("list", { name: "Inbox" });
  await list.scrollIntoViewIfNeeded();
  const swipe = async (by: number) => {
    const box = (await list.getByRole("listitem").first().boundingBox())!;
    const [x, y] = [box.x + (by > 0 ? 40 : box.width - 40), box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + by, y, { steps: 10 });
    await page.mouse.up();
  };
  await swipe(-110);
  await list.getByRole("button", { name: "Archive" }).first().click();
  await expect(list.getByRole("listitem")).toHaveCount(2);
  await swipe(-300);
  await expect(list.getByRole("listitem")).toHaveCount(1);
});

test("a payment needs the whole swipe", async ({ page }) => {
  await openPage(page, "/components/web/actions/swipe-to-confirm");
  const demo = figure(page, "Pull the handle");
  const handle = demo.getByRole("button", { name: "Swipe to pay $24.00" });
  await handle.scrollIntoViewIfNeeded();
  const pull = async (by: number) => {
    const box = (await handle.boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 20 + by, box.y + 20, { steps: 10 });
    await page.mouse.up();
  };
  await pull(80);
  await expect(demo.locator("[data-slot=swipe-to-confirm]")).toHaveAttribute("data-state", "idle");
  await page.waitForTimeout(600);
  await pull(400);
  await expect(demo.getByRole("status")).toHaveText("Done");
});

test("holding the button confirms, a short press does not", async ({ page }) => {
  await openPage(page, "/components/web/actions/hold-to-confirm");
  const button = figure(page, "Hold the button").getByRole("button");
  await button.click({ delay: 200 });
  await expect(page.getByText("Nothing is deleted yet.")).toBeVisible();
  await button.click({ delay: 1500 });
  await expect(page.getByText("The project is gone.")).toBeVisible();
});

test("a photo is cropped into a new picture", async ({ page }) => {
  await openPage(page, "/components/web/inputs/image-cropper");
  const demo = figure(page, "A round photo");
  await demo.getByRole("slider", { name: "Zoom" }).press("PageUp");
  await demo.getByRole("group", { name: /Picture to crop/ }).press("ArrowRight");
  await demo.getByRole("button", { name: "Use this photo" }).click();
  const result = demo.getByRole("img", { name: "The cropped picture" });
  await expect(result).toBeVisible();
  expect(await result.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])).toEqual([320, 320]);
});

test("the theme toggle switches the site", async ({ page }) => {
  await openPage(page, "/components/web/actions/theme-toggle");
  const demo = figure(page, "This one switches");
  const before = await demo.getByRole("button").getAttribute("aria-label");
  await demo.getByRole("button").click();
  await expect(demo.getByRole("button")).not.toHaveAttribute("aria-label", before ?? "");
  await expect(page.locator("html")).toHaveAttribute("data-theme", before === "Switch to dark" ? "dark" : "light");
  await figure(page, "Three choices").getByRole("radio", { name: "System" }).last().click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
});

test("open menus and panels have no accessibility issues", async ({ page }) => {
  await openPage(page, "/components/web/actions/speed-dial");
  await page.getByRole("button", { name: "Create" }).first().click();
  await expect(page.getByRole("menuitem", { name: "New note" })).toBeVisible();
  await expectNoIssues(page, "[role=menu]");
  await openPage(page, "/components/web/feedback/notification-center");
  await page.getByRole("button", { name: "Notifications, 2 unread" }).click();
  await expect(page.getByRole("dialog", { name: "Notifications" })).toBeVisible();
  await expectNoIssues(page, "[data-slot=popover-content]");
});
