import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test("a queued message can be dragged to another place", async ({ page, isMobile }) => {
  test.skip(isMobile, "dragging is checked with a mouse; the arrow keys have a unit test");
  await openPage(page, "/web/components/ai-agents-and-media/queue");
  const demo = page.getByRole("figure", { name: /Three waiting messages/ });
  const handles = demo.getByRole("button", { name: /^Move/ });
  await expect(handles).toHaveCount(3);
  await demo.scrollIntoViewIfNeeded();
  const from = (await handles.nth(0).boundingBox())!;
  const to = (await handles.nth(2).boundingBox())!;
  await page.mouse.move(from.x + 16, from.y + 16);
  await page.mouse.down();
  await page.mouse.move(to.x + 16, to.y + 24, { steps: 20 });
  await page.mouse.up();
  await expect(handles.nth(2)).toHaveAccessibleName("Move Check it on a small phone too");
});

test("steps of a workflow are laid out and can be chosen with the keyboard", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/web/components/ai-agents-and-media/workflow-canvas");
  const demo = page.getByRole("figure", { name: /A workflow with a branch/ });
  const steps = demo.locator(".react-flow__node");
  await expect(steps).toHaveCount(5);
  await expect(steps.last()).toBeVisible();
  // Everything fits on the canvas.
  const canvas = (await demo.getByRole("group", { name: "Workflow" }).boundingBox())!;
  for (const box of await Promise.all((await steps.all()).map((step) => step.boundingBox()))) {
    expect(box!.x).toBeGreaterThanOrEqual(canvas.x);
    expect(box!.x + box!.width).toBeLessThanOrEqual(canvas.x + canvas.width);
  }
  await steps.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(steps.nth(1)).toHaveClass(/selected/);
});

test("a voice recording starts, and Escape cancels it", async ({ page }) => {
  await openPage(page, "/web/components/ai-agents-and-media/voice-input");
  const demo = page.getByRole("figure", { name: /A microphone button/ });
  await demo.getByRole("button", { name: "Start talking" }).click();
  await expect(demo.getByRole("button", { name: "Finish recording" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(demo.getByRole("button", { name: "Start talking" })).toBeFocused();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`opened agent components have no WCAG 2.1 A/AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await openPage(page, "/preview");
    await page.locator("#checkpoint").getByRole("button", { name: /Restore/ }).click();
    await page.locator("#run-timeline").getByRole("button", { name: /Plan the work/ }).first().click();
    await page.locator("#artifact-panel").getByRole("tab", { name: "Code" }).click();
    await page.locator("#stack-trace").getByRole("button", { name: /library calls/ }).click();
    await page.locator("#image-generation").getByRole("button", { name: /^Choose/ }).first().click();
    for (const id of ["checkpoint", "run-timeline", "artifact-panel", "stack-trace", "image-generation"]) {
      const { violations } = await new AxeBuilder({ page })
        .include(`#${id}`)
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    }
  });
}
