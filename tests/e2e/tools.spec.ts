import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test("palette generator keeps the base as step 600 and remembers it", async ({ page }) => {
  await page.goto("/tools/palette-generator");
  const tool = page.getByRole("region", { name: "Palette generator" });
  const base = tool.getByRole("textbox", { name: "Base color", exact: true });
  await base.fill("#12");
  await expect(tool.getByText("Enter a hex color like #1A4DF5")).toBeVisible();
  await base.fill("#C2410C");
  await expect(tool.getByRole("list", { name: "The blue scale" }).getByText("#C2410C")).toBeAttached();
  await expect(tool.getByText(/^600 on white · /)).toBeVisible();
  await page.reload();
  await expect(tool.getByRole("textbox", { name: "Base color", exact: true })).toHaveValue("#C2410C");
  await tool.getByRole("button", { name: "Export tokens" }).click();
  await expect(page.getByRole("menuitem", { name: "Copy W3C tokens" })).toBeVisible();
});

test("contrast checker rates a pair and fixes a failing one", async ({ page }) => {
  await page.goto("/tools/contrast-checker");
  const tool = page.getByRole("region", { name: "Contrast checker" });
  await expect(tool.getByText("6.0 : 1")).toBeVisible();
  await tool.getByRole("textbox", { name: "Text color", exact: true }).fill("#A3A3A3");
  await expect(tool.getByText("Fail · Normal text AA", { exact: true })).toBeVisible();
  await tool.getByRole("button", { name: /^Use neutral-/ }).click();
  await expect(tool.getByText("Pass · Normal text AA", { exact: true })).toBeVisible();
  await tool.getByRole("button", { name: "Swap colors" }).click();
  await expect(tool.getByRole("textbox", { name: "Text color", exact: true })).toHaveValue("#FFFFFF");
});

test("type scale follows the base size and ratio", async ({ page }) => {
  await page.goto("/tools/type-scale");
  const tool = page.getByRole("region", { name: "Type scale" });
  await tool.getByRole("spinbutton", { name: "Base size" }).fill("20");
  await expect(tool.getByText("xl · 49")).toBeVisible();
  await tool.getByRole("combobox", { name: "Ratio" }).click();
  await page.getByRole("option", { name: "Minor third · 1.2" }).click();
  await expect(tool.getByText("xl · 41")).toBeVisible();
});

test("token converter switches formats and reports bad JSON", async ({ page }) => {
  await page.goto("/tools/token-converter");
  const tool = page.getByRole("region", { name: "Token converter" });
  await expect(tool.locator("pre")).toContainText("--color-primary: var(--blue-600);");
  await tool.getByRole("combobox", { name: "To" }).click();
  await page.getByRole("option", { name: "Flat JSON" }).click();
  await expect(tool.locator("pre")).toContainText('"color-primary": "#1A4DF5"');
  await tool.getByRole("textbox", { name: "Input" }).fill("{");
  await expect(tool.getByText("This is not valid JSON yet.")).toBeVisible();
});

test("theme editor previews a new primary in Light and Dark", async ({ page }) => {
  // Waits for hydration: a color filled before it would never reach the preview.
  await openPage(page, "/tools/theme-editor");
  const tool = page.getByRole("region", { name: "Theme editor" });
  const preview = tool.getByRole("group", { name: "Theme preview" });
  await tool.getByLabel("Primary color").fill("#c2410c");
  await expect(preview.getByRole("button", { name: "Send invite" })).toHaveCSS("background-color", "rgb(194, 65, 12)");
  const light = await preview.evaluate((el) => getComputedStyle(el).backgroundColor);
  await tool.getByRole("switch", { name: "Dark preview" }).click();
  await expect.poll(() => preview.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(light);
  await expect(tool.getByText(/^Text on background · /)).toBeVisible();
});
