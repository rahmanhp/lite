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
