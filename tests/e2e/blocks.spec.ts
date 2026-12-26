import { expect, test } from "@playwright/test";

test("a block shows its preview, its own code and a copy button", { tag: "@smoke" }, async ({ page }) => {
  await page.goto("/blocks/authentication");
  const frame = page.getByRole("region", { name: "Sign in", exact: true });
  await expect(frame.getByRole("heading", { name: "Sign in to Lite" })).toBeVisible();
  await expect(frame.getByRole("button", { name: "Copy Sign in code" })).toBeVisible();
  await frame.getByRole("tab", { name: "Code" }).click();
  // The copied file is self-contained: example text lives in the block, not in the site's content files.
  const code = frame.getByRole("tabpanel", { name: "React" });
  await expect(code).toContainText("const content = {");
  await expect(code).not.toContainText("@/content/");
});

test("a block and every example follow the framework that was picked", async ({ page }) => {
  await page.goto("/blocks/authentication");
  const frame = page.getByRole("region", { name: "Sign in", exact: true });
  await frame.getByRole("tab", { name: "Code" }).click();
  await frame.getByRole("tab", { name: "Astro" }).click();
  // The block itself, not only the short file that draws it.
  await expect(frame.getByRole("tabpanel", { name: "Astro" })).toContainText("// SignIn.tsx");
  await expect(frame.getByRole("tabpanel", { name: "Astro" })).toContainText("<liteds-sign-in");
  await frame.getByRole("tab", { name: "Vue" }).click();
  await expect(frame.getByRole("tabpanel", { name: "Vue" })).toContainText('<script setup lang="ts">');
  expect(await page.evaluate(() => localStorage.getItem("liteds:framework"))).toBe("vue");

  await page.goto("/components/web/button");
  const main = page.getByRole("main");
  await expect(main.getByRole("tab", { name: "Vue" })).toHaveAttribute("aria-selected", "true");
  await expect(main.getByRole("tabpanel", { name: "Vue" })).toContainText("<template>");
  await main.getByRole("tab", { name: "Svelte" }).click();
  await expect(main.getByRole("tabpanel", { name: "Svelte" })).toContainText('<script lang="ts">');
  await main.getByRole("tab", { name: "React Native" }).click();
  await expect(main.getByRole("tabpanel", { name: "React Native" })).toContainText('from "@/components/ui/');
  // React shows for a pick that a page does not have.
  await page.goto("/components/web/tooltip");
  await expect(main.getByRole("tab", { name: "React Native" })).toHaveCount(0);
  await expect(main.getByRole("tab", { name: "React", exact: true })).toHaveAttribute("aria-selected", "true");
});

test("the adaptive block follows the width of its canvas", async ({ page }) => {
  await page.goto("/blocks/adaptive");
  const frames = page.getByRole("group", { name: "Projects preview" });
  await expect(frames).toHaveCount(4);
  // Compact: list only. Medium and Expanded: list and detail side by side.
  await expect(frames.nth(0).getByRole("heading", { name: "Website redesign" })).toBeHidden();
  await expect(frames.nth(2).getByRole("heading", { name: "Website redesign" })).toBeVisible();
});
