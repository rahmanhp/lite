import { expect, test } from "@playwright/test";

test("changelog lists releases from CHANGELOG.md, newest marked Latest", async ({ page }) => {
  await page.goto("/resources/changelog");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: /^0\.0\.0/ }).first()).toBeVisible();
  await expect(main.getByText("Latest", { exact: true }).first()).toBeVisible();
});

test("figma kits say coming soon and link nowhere yet", async ({ page }) => {
  await page.goto("/resources/figma-kits");
  const main = page.getByRole("main");
  await expect(main.getByText("Coming soon to Figma Community").first()).toBeVisible();
  await expect(main.getByRole("link", { name: /Open in Figma/ })).toHaveCount(0);
});

test("lite icons links to its live site", async ({ page }) => {
  await page.goto("/resources/lite-icons");
  await expect(page.getByRole("main").locator('a[href="https://liteicons.vercel.app"]').first()).toBeVisible();
});
