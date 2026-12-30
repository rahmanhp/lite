import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test("a sent message moves to the top and gets a written reply", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/web/components/ai-chat/conversation");
  const demo = page.getByRole("figure", { name: /Type a message/ });
  const log = demo.getByRole("log");
  const field = demo.getByRole("textbox", { name: "Message" });
  await field.fill("How do I start?");
  await field.press("Enter");
  await expect(field).toHaveValue("");
  await expect(field).toBeFocused();
  await expect(demo.getByRole("button", { name: "Stop" })).toBeVisible();
  const question = log.locator("[data-from=user]").last();
  await expect(question).toContainText("How do I start?");
  await expect
    .poll(async () => ((await question.boundingBox())?.y ?? 0) - ((await log.boundingBox())?.y ?? 0))
    .toBeLessThan(24);
  await expect(log.locator("[data-from=assistant]").last()).toContainText("how many people will come.");
  await expect(demo.getByRole("button", { name: "Send" })).toBeVisible();
});

test("the conversation stays where the reader is and offers a way back", async ({ page }) => {
  await openPage(page, "/web/components/ai-chat/conversation");
  const demo = page.getByRole("figure", { name: /Type a message/ });
  const log = demo.getByRole("log");
  const field = demo.getByRole("textbox", { name: "Message" });
  await field.fill("How do I start?");
  await field.press("Enter");
  await expect(log.locator("[data-from=assistant][data-status=writing]")).toBeVisible();
  await log.hover();
  await page.mouse.wheel(0, -1000);
  const latest = demo.getByRole("button", { name: "Jump to latest" });
  await expect(latest).toBeVisible();
  await expect(demo.getByRole("button", { name: "Send" })).toBeVisible();
  await expect(latest).toBeVisible();
  await latest.click();
  await expect(latest).toBeHidden();
  await expect(log.locator("[data-from=user]").last()).toBeInViewport();
});

test("a suggestion starts an empty conversation", async ({ page }) => {
  await openPage(page, "/web/components/ai-chat/conversation");
  const demo = page.getByRole("figure", { name: /An empty conversation/ });
  await demo.getByRole("button", { name: "Plan my week" }).click();
  await expect(demo.getByRole("log").locator("[data-from=user]")).toContainText("Plan my week");
});

test("the prompt input grows with the text, up to eight lines", async ({ page }) => {
  await openPage(page, "/preview");
  const field = page.locator("#prompt-input").getByRole("textbox").first();
  await expect.poll(async () => (await field.boundingBox())?.height).toBe(20);
  await field.fill("one\ntwo\nthree");
  await expect.poll(async () => (await field.boundingBox())?.height).toBe(60);
  await field.fill(Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n"));
  await expect.poll(async () => (await field.boundingBox())?.height).toBe(160);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`open and answered chat components have no WCAG 2.1 A/AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await openPage(page, "/preview");
    await page.locator("#reasoning").getByRole("button").click();
    await page.locator("#tool-call").getByRole("button", { name: /3 files found/ }).click();
    await page.locator("#approval").getByRole("button", { name: "Allow once" }).click();
    await page.locator("#clarifying-question").getByText("Slides").click();
    const scan = async (selector: string) => {
      const { violations } = await new AxeBuilder({ page })
        .include(selector)
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    };
    for (const id of ["reasoning", "tool-call", "approval", "clarifying-question"]) await scan(`#${id}`);
    await page.locator("#sources").getByRole("button", { name: "3 sources" }).click();
    await scan("[data-slot=popover-content]");
    await page.keyboard.press("Escape");
    await page.locator("#model-picker").getByRole("button").click();
    await scan("[data-slot=model-picker-menu]");
  });
}
