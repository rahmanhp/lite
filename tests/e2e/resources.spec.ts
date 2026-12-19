import { expect, test } from "@playwright/test";

test("changelog lists releases from CHANGELOG.md, newest marked Latest", async ({ page }) => {
  await page.goto("/resources/changelog");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: /^0\.0\.0/ }).first()).toBeVisible();
  await expect(main.getByText("Latest", { exact: true }).first()).toBeVisible();
});

test("figma kits link each kit to Figma Community", async ({ page }) => {
  await page.goto("/resources/figma-kits");
  const links = page.getByRole("main").getByRole("link", { name: /Open in Figma/ });
  await expect(links).toHaveCount(5);
  for (const href of await links.evaluateAll((items) => items.map((item) => item.getAttribute("href")))) {
    expect(href).toMatch(/^https:\/\/www\.figma\.com\/community\/file\/\d+$/);
  }
});

test("lite icons links to its live site", async ({ page }) => {
  await page.goto("/resources/lite-icons");
  await expect(page.getByRole("main").locator('a[href="https://liteicons.vercel.app"]').first()).toBeVisible();
});
