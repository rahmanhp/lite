import { expect, test } from "@playwright/test";

test("a block shows its preview, its own code and a copy button", { tag: "@smoke" }, async ({ page }) => {
  await page.goto("/blocks/authentication");
  const frame = page.getByRole("region", { name: "Sign in", exact: true });
  await expect(frame.getByRole("heading", { name: "Sign in to Lite" })).toBeVisible();
  await expect(frame.getByRole("button", { name: "Copy Sign in code" })).toBeVisible();
  await frame.getByRole("tab", { name: "Code" }).click();
  await expect(frame.getByText("sign-in.tsx")).toBeVisible();
  // The copied file is self-contained: example text lives in the block, not in the site's content files.
  await expect(frame.locator("pre")).toContainText("const content = {");
  await expect(frame.locator("pre")).not.toContainText("@/content/");
});

test("the adaptive block follows the width of its canvas", async ({ page }) => {
  await page.goto("/blocks/adaptive");
  const frames = page.getByRole("group", { name: "Projects preview" });
  await expect(frames).toHaveCount(4);
  // Compact: list only. Medium and Expanded: list and detail side by side.
  await expect(frames.nth(0).getByRole("heading", { name: "Website redesign" })).toBeHidden();
  await expect(frames.nth(2).getByRole("heading", { name: "Website redesign" })).toBeVisible();
});
