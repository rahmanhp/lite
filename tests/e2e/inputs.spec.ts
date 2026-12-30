import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { example, openPage } from "./helpers";

test("a phone number takes its country from the list and keeps the focus", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/components/web/inputs/phone-input");
  const demo = example(page, "A phone number in Indonesia.");
  await demo.getByRole("button").click();
  const search = page.getByRole("combobox", { name: "Search countries" });
  await expect(search).toBeFocused();
  await search.fill("japan");
  await search.press("Enter");
  const field = demo.getByRole("textbox", { name: "Phone number" });
  await expect(field).toBeFocused();
  await page.keyboard.type("9012345678");
  await expect(field).toHaveValue("90 1234 5678");
  await expect(demo.getByRole("button")).toContainText("+81");
});

test("a mention goes into the text at the caret", async ({ page }) => {
  await openPage(page, "/components/web/inputs/mention-input");
  const field = page.getByRole("textbox", { name: "Comment" });
  await field.press("ControlOrMeta+End");
  await field.pressSequentially(" @bud");
  const option = page.getByRole("option", { name: /Budi Santoso/ });
  await expect(option).toBeVisible();
  // The list opens at the @, not at the edge of the field.
  const [list, box] = [await option.boundingBox(), await field.boundingBox()];
  expect(list?.x ?? 0).toBeGreaterThan(box?.x ?? 0);
  await option.click();
  await expect(field).toHaveValue(/@Budi Santoso $/);
  await expect(field).toBeFocused();
});

test("a signature is drawn, taken back and typed", async ({ page }) => {
  await openPage(page, "/components/web/inputs/signature-pad");
  const demo = example(page, "Sign with a finger or a mouse.");
  const pad = demo.getByRole("img", { name: "Signature" });
  // To the middle: on a phone "On this page" lies over the bottom of the screen.
  await pad.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  const box = await pad.boundingBox();
  if (!box) throw new Error("The pad has no box");
  await page.mouse.move(box.x + 40, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 90, { steps: 8 });
  await page.mouse.up();
  await expect(demo.getByRole("img", { name: "Signature, signed" })).toBeVisible();
  await demo.getByRole("button", { name: "Undo" }).click();
  await expect(demo.getByRole("img", { name: "Signature", exact: true })).toBeVisible();
  await demo.getByRole("radio", { name: "Type" }).click();
  await demo.getByRole("textbox", { name: "Your full name" }).fill("Ayu Pratama");
  await expect(demo.getByRole("button", { name: "Clear" })).toBeEnabled();
});

test("the rich text editor formats, links and follows Markdown", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/components/web/inputs/rich-text-editor");
  const demo = example(page, "An empty editor.");
  const text = demo.getByRole("textbox", { name: "Description" });
  await text.click();
  await page.keyboard.type("## Plan");
  await page.keyboard.press("Enter");
  await expect(text.getByRole("heading", { name: "Plan" })).toBeVisible();
  await demo.getByRole("button", { name: "Bold" }).click();
  // The editor takes the focus back a frame after the click; typing sooner loses the first letter.
  await expect(text).toBeFocused();
  await page.keyboard.type("Today");
  await expect(text.locator("strong")).toHaveText("Today");
  await expect(demo.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "true");
  await text.locator("strong").dblclick();
  await demo.getByRole("button", { name: "Link", exact: true }).click();
  await page.getByRole("textbox", { name: "Web address" }).fill("example.com");
  await page.keyboard.press("Enter");
  await expect(text.locator("a")).toHaveAttribute("href", "https://example.com");
});

test("a wrong PIN is refused and emptied, the right one unlocks", async ({ page }) => {
  await openPage(page, "/components/web/inputs/keypad");
  const demo = example(page, "A PIN of four digits.");
  const pin = demo.getByRole("group", { name: "PIN" });
  await pin.getByRole("button", { name: "9" }).click();
  await page.keyboard.type("999");
  await expect(demo.getByText("That PIN is not right. Try again.")).toBeVisible();
  await expect(demo.getByText("0 of 4 digits entered")).toBeAttached();
  await page.keyboard.type("1234");
  await expect(demo.getByText("Unlocked")).toBeVisible();
});

const section = (page: Page, id: string) => page.locator(`#${id}`);

for (const colorScheme of ["light", "dark"] as const) {
  test(`open inputs have no WCAG 2.1 A/AA violations (${colorScheme})`, async ({ page }) => {
    // Ten scans of a long page: close to the normal 30 seconds on GitHub's machines.
    test.slow();
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await openPage(page, "/preview");
    const scan = async (selector: string) => {
      const { violations } = await new AxeBuilder({ page }).include(selector).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(violations.map((v) => `${selector} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    };
    for (const [id, button] of [
      ["phone-input", /Country code/],
      ["time-picker", "Choose a time"],
      ["color-picker", /Color Picker/],
      ["emoji-picker", "Add an emoji"],
      ["country-picker", /Country Picker/],
    ] as const) {
      await section(page, id).getByRole("button", { name: button }).first().click();
      await expect(page.locator("[role=dialog]")).toBeVisible();
      await scan("[role=dialog]");
      await page.keyboard.press("Escape");
      await expect(page.locator("[role=dialog]")).toBeHidden();
    }
    await section(page, "password-input").getByLabel("Password Input", { exact: true }).fill("Abc1");
    await scan("#password-input");
    await section(page, "people-picker").getByRole("combobox").first().click();
    await expect(page.getByRole("listbox", { name: "People" })).toBeVisible();
    await scan("[role=listbox]");
    await page.keyboard.press("Escape");
    await section(page, "poll").getByText("Pizza place").first().click();
    await section(page, "poll").getByRole("button", { name: "Vote" }).click();
    await scan("#poll");
    await section(page, "inline-edit").getByRole("button", { name: /Night owls/ }).click();
    await page.keyboard.type("Day birds");
    await page.keyboard.press("Enter");
    await expect(page.getByText("Your change was not saved. Try again.")).toBeVisible();
    await scan("#inline-edit");
  });
}
