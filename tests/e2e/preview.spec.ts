import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

// The internal component preview: not a public route (not in ROUTES or the sitemap), never indexed.
test("the component preview lists the components and is not indexed", async ({ page }) => {
  await openPage(page, "/preview");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Component preview");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const components = [
    ...["Button", "Icon Button", "Link", "Toggle", "Toggle Group", "Button Group"],
    ...["Label", "Field", "Input", "Textarea", "Checkbox", "Radio Group", "Switch"],
    ...["Alert", "Badge", "Progress", "Spinner", "Skeleton", "Empty State", "Toast"],
    ...["Dialog", "Alert Dialog", "Sheet", "Popover", "Tooltip", "Hover Card", "Dropdown Menu", "Context Menu", "Command"],
    ...["Card", "Avatar", "Separator", "Kbd", "Accordion", "Collapsible", "Aspect Ratio", "Scroll Area", "Resizable"],
  ];
  for (const name of components) {
    await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
  }
  const toggle = page.getByRole("button", { name: "Favorite", exact: true }).first();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("the preview's form, feedback and disclosure components respond", async ({ page }) => {
  await openPage(page, "/preview");
  const field = page.getByRole("textbox", { name: "Email" }).nth(1);
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(field).toHaveAccessibleDescription("Enter an email address like name@example.com.");

  const off = page.getByRole("checkbox", { name: "Off" }).first();
  await off.click();
  await expect(off).toHaveAttribute("aria-checked", "true");

  const notifications = page.getByRole("switch", { name: "Notifications" }).first();
  await notifications.click();
  await expect(notifications).toBeChecked();

  await page.getByRole("button", { name: "Does it work with Figma?" }).click();
  await expect(page.getByText("Every component has a matching Figma component")).toBeVisible();

  await page.getByRole("button", { name: "Show success" }).click();
  await expect(page.locator("[data-slot=toast]").getByText("Invite sent")).toBeVisible();
});

test("the preview's overlays open, trap focus and close with Escape", async ({ page }) => {
  await openPage(page, "/preview");
  await page.getByRole("button", { name: "Medium (480)" }).click();
  const dialog = page.getByRole("dialog", { name: "Edit profile" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Display name" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(page.getByRole("alertdialog", { name: "Delete this project?" })).toBeVisible();
  await page.getByRole("button", { name: "Keep project" }).click();
  await expect(page.getByRole("alertdialog")).toBeHidden();

  await page.getByRole("button", { name: "Options" }).click();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toBeVisible();
  await page.keyboard.press("Escape");

  const search = page.getByRole("combobox", { name: "Search commands" });
  await search.fill("prof");
  await expect(page.locator("[data-slot=command-item]")).toHaveCount(1);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`the component preview has no WCAG 2.1 A/AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openPage(page, "/preview");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });

  test(`the preview's open overlays have no WCAG 2.1 A/AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openPage(page, "/preview");
    for (const [open, role] of [
      ["Medium (480)", "dialog"],
      ["Delete project", "alertdialog"],
      ["Options", "menu"],
    ] as const) {
      await page.getByRole("button", { name: open }).click();
      await expect(page.getByRole(role)).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include(`[role=${role}]`)
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(results.violations.map((v) => `${open} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(page.getByRole(role)).toBeHidden();
    }
  });
}
