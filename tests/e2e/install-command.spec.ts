import { expect, test } from "@playwright/test";

test("install commands switch package manager and remember the pick", async ({ page }) => {
  await page.goto("/get-started/develop");
  const main = page.getByRole("main");
  const tabs = main.getByRole("tablist", { name: "Package manager" });
  await expect(tabs.getByRole("tab", { name: "npm", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(main.getByRole("tabpanel").first()).toContainText("npx @liteds/cli init");

  await tabs.getByRole("tab", { name: "pnpm", exact: true }).click();
  await expect(main.getByRole("tabpanel").first()).toContainText("pnpm dlx @liteds/cli init");

  await tabs.getByRole("tab", { name: "pnpm", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "yarn", exact: true })).toBeFocused();
  await expect(main.getByRole("tabpanel").first()).toContainText("yarn dlx @liteds/cli add button dialog");

  await page.reload();
  await expect(main.getByRole("tablist", { name: "Package manager" }).getByRole("tab", { name: "yarn", exact: true })).toHaveAttribute("aria-selected", "true");
  expect(await page.evaluate(() => localStorage.getItem("liteds:package-manager"))).toBe("yarn");
});
