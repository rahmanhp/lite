import { expect, test } from "@playwright/test";
import { ROUTES, openPage, smokeTag } from "./helpers";

// PRD widths: desktop, tablet and mobile.
const WIDTHS = [1440, 1024, 768, 375];

for (const path of ROUTES) {
  for (const width of WIDTHS) {
    test(`${path} at ${width}px has no horizontal scroll`, { tag: smokeTag(path) }, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openPage(page, path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test("the header fits between laptop and desktop widths", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/foundations/color");
  for (const width of [1025, 1080, 1279, 1280, 1391, 1392]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
  }
});

test("the sidebar lines up with the logo in the header", async ({ page, isMobile }) => {
  test.skip(isMobile, "The desktop project checks every width.");
  const left = (el: Element) => el.getBoundingClientRect().left;
  for (const width of [1440, 1080, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await openPage(page, "/get-started");
    const logo = await page.getByRole("banner").locator("a[href='/']").first().evaluate(left);
    if (width < 1025) await page.getByRole("button", { name: "Open menu" }).click();
    const field = page.locator("input[aria-keyshortcuts='/']:visible");
    await expect.poll(() => field.evaluate(left), `${width}px`).toBe(logo);
  }
});
