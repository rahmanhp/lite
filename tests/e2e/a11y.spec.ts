import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ROUTES, openPage } from "./helpers";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/**
 * Violations waiting for a design decision (add one only with Rahman's OK). Each entry skips
 * one rule on one selector; remove it once the issue is fixed so the test guards it again.
 * Anything not listed here fails the test.
 */
const KNOWN_ISSUES: { rule: string; selector: string; note: string }[] = [];

/** Violations as "rule: selector", minus the known issues above. */
async function newViolations(page: Page) {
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
  test(`${path} has no new WCAG 2.1 A/AA violations`, async ({ page }) => {
    await openPage(page, path);
    expect(await newViolations(page)).toEqual([]);
  });
}

test("the notify form has no new violations with an error and after signing up", async ({ page }) => {
  await openPage(page, "/");
  await page.route("**/api/notify", (route) => route.fulfill({ status: 400, json: { result: "invalid" } }));
  await page.getByRole("button", { name: "Kabari aku" }).click();
  await expect(page.getByRole("main").getByRole("alert")).not.toBeEmpty();
  expect(await newViolations(page)).toEqual([]);

  await page.unroute("**/api/notify");
  await page.route("**/api/notify", (route) => route.fulfill({ status: 200, json: { result: "ok" } }));
  await page.getByLabel("Email", { exact: true }).fill("nama@contoh.com");
  await page.getByRole("button", { name: "Kabari aku" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  expect(await newViolations(page)).toEqual([]);
});

test("the 404 page has no new violations", async ({ page }) => {
  await openPage(page, "/tidak-ada");
  expect(await newViolations(page)).toEqual([]);
});
