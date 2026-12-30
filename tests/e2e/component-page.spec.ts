import { expect, test } from "@playwright/test";

const BUTTON = "/web/components/actions/button";
const SIGN_IN = "/web/blocks/authentication/sign-in";

test.describe("Component and block pages", () => {
  test("the preview says what a part is, on hover and with the keyboard @smoke", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(BUTTON);
    const preview = page.getByRole("region", { name: /every button variant/ });
    const tip = preview.locator('[data-slot="preview-tip"]');
    await expect(tip).toBeHidden();
    await preview.getByRole("button", { name: "Delete account" }).hover();
    await expect(tip).toContainText("Deletes something or can't be undone.");
    await preview.getByRole("button", { name: "Cancel" }).focus();
    await expect(tip).toContainText("Secondary");
  });

  test("the theme and the device change the preview only", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(BUTTON);
    const preview = page.getByRole("region", { name: /every button variant/ });
    const color = (selector: string) => page.locator(selector).first().evaluate((node) => getComputedStyle(node).backgroundColor);
    const site = await color("html");
    await preview.getByRole("button", { name: "Show this preview in Dark" }).click();
    await expect(preview.getByRole("button", { name: "Show this preview in Light" })).toBeVisible();
    expect(await color("html")).toBe(site);
    expect(await color('[data-device] [data-slot="card"]')).not.toBe(site);

    const content = preview.locator("[data-device]");
    await preview.getByRole("button", { name: "Mobile" }).click();
    await expect(content).toHaveAttribute("data-device", "mobile");
    expect((await content.boundingBox())!.width).toBeCloseTo(375, 0);
  });

  test("a box can be Light on a Dark site", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(BUTTON);
    await page.getByRole("button", { name: "Show this preview in Light" }).click();
    const card = page.locator('[data-device] [data-slot="card"]');
    await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
  });

  test("a phone has a legend, and shows a desktop smaller", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(BUTTON);
    const preview = page.getByRole("region", { name: /every button variant/ });
    await expect(preview.getByRole("button", { name: "Mobile" })).toHaveAttribute("aria-pressed", "true");
    await preview.getByRole("button", { name: "Danger", exact: true }).click();
    await expect(preview.getByText("Deletes something or can't be undone.").last()).toBeVisible();
    await preview.getByRole("button", { name: "Desktop" }).click();
    expect((await preview.locator("[data-device]").boundingBox())!.width).toBeLessThanOrEqual(343);
  });

  test("a part of a block opens the page of its component", async ({ page, isMobile }) => {
    // A tap picks the part; the legend has the link then.
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(SIGN_IN);
    await page.getByRole("region", { name: "Sign in preview" }).getByRole("button", { name: "Sign in" }).click();
    if (isMobile) await page.getByRole("link", { name: "Open Button" }).click();
    await expect(page).toHaveURL(new RegExp(`${BUTTON}$`));
  });

  test("the install box follows the package manager and the framework", async ({ page }) => {
    await page.goto(BUTTON);
    const box = page.locator("section", { has: page.getByRole("heading", { name: "Install", exact: true }) }).last();
    await box.getByRole("tab", { name: "Vue" }).click();
    await expect(box.getByRole("tabpanel")).toContainText("@liteds/vue");
    await box.getByRole("button", { name: "Package manager: npm" }).click();
    await page.getByRole("menuitem", { name: "pnpm" }).click();
    await expect(box.getByRole("tabpanel")).toContainText("pnpm dlx @liteds/cli add button");
  });
});
