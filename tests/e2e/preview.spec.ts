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

for (const colorScheme of ["light", "dark"] as const) {
  test(`the component preview has no WCAG 2.1 A/AA violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openPage(page, "/preview");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}
