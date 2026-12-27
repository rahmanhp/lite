import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ROUTES, openPage, smokeTag } from "./helpers";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/**
 * Violations waiting for a design decision (add one only with Rahman's OK). Each entry skips
 * one rule on one selector; remove it once the issue is fixed so the test guards it again.
 * Anything not listed here fails the test.
 */
const KNOWN_ISSUES: { rule: string; selector: string; note: string }[] = [];

/**
 * Violations as "rule: selector", minus the known issues above. Text that is still fading in, such as a new row of
 * Animated List, has too little contrast for a moment: what is found counts only when it is still there once the page is
 * at rest.
 */
async function newViolations(page: Page) {
  const deadline = Date.now() + 8_000;
  let found = await scan(page);
  while (found.length > 0 && Date.now() < deadline) {
    await page.waitForTimeout(1_000);
    found = await scan(page);
  }
  return found;
}

async function scan(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const found: string[] = [];
  for (const { id, nodes } of results.violations) {
    for (const node of nodes) {
      const selector = node.target.join(" ");
      const skips = KNOWN_ISSUES.filter((issue) => issue.rule === id).map((issue) => issue.selector);
      const isKnown = skips.length > 0 && (await page.locator(selector).first().evaluate(
        (element, selectors) => selectors.some((known) => element.closest(known) !== null),
        skips
      ));
      if (!isKnown) found.push(`${id}: ${selector}`);
    }
  }
  return found;
}

for (const path of ROUTES) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} has no new WCAG 2.1 A/AA violations (${colorScheme})`, { tag: smokeTag(path) }, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await openPage(page, path);
      expect(await newViolations(page)).toEqual([]);
    });
  }
}

test("the 404 page has no new violations", async ({ page }) => {
  await openPage(page, "/tidak-ada");
  expect(await newViolations(page)).toEqual([]);
});

test("search, the docs drawer and the picked Dark theme have no new violations", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await openPage(page, "/get-started/overview");
  await page.getByRole("button", { name: "Search the docs" }).click();
  await expect(page.getByRole("dialog", { name: "Search" })).toBeVisible();
  expect(await newViolations(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("dialog", { name: "Docs" })).toBeVisible();
  expect(await newViolations(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  expect(await newViolations(page)).toEqual([]);
});
