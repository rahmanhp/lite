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
    ...["Select", "Combobox", "Slider", "Input OTP", "Calendar", "Date Picker", "File Upload"],
    ...["Alert", "Badge", "Progress", "Spinner", "Skeleton", "Empty State", "Toast"],
    ...["Dialog", "Alert Dialog", "Sheet", "Popover", "Tooltip", "Hover Card", "Dropdown Menu", "Context Menu", "Command"],
    ...["Tabs", "Breadcrumb", "Pagination", "Navigation Menu", "Stepper", "Sidebar", "Page Nav", "Nav Drawer"],
    ...["Card", "Avatar", "Separator", "Kbd", "Accordion", "Collapsible", "Aspect Ratio", "Scroll Area", "Resizable"],
    ...["Table", "Data Table", "Code Block", "Chart"],
    ...["Prompt Input", "Message", "Conversation", "Conversation List", "Message Actions", "Branch Switcher"],
    ...["Typing Indicator", "Suggestions", "Reasoning", "Tool Call", "Approval", "Clarifying Question"],
    ...["Sources", "Attachment", "Model Picker", "Context Meter"],
    ...["Plan", "Task List", "Checkpoint", "Queue", "Agent Card", "Subagent Tree", "Run Timeline", "Artifact Panel"],
    ...["Diff Viewer", "Terminal", "Stack Trace", "Test Results", "Web Preview", "Voice Input", "Voice Orb"],
    ...["Transcript", "Image Generation", "Workflow Canvas"],
    ...["Number Input", "Password Input", "Search Input", "Tag Input", "Phone Input", "Currency Input", "Mention Input"],
    ...["Rich Text Editor", "Time Picker", "Color Picker", "Emoji Picker", "People Picker", "Country Picker", "Rating"],
    ...["Inline Edit", "Copy Field", "Signature Pad", "Keypad", "Checkbox Tree", "Transfer List", "Filter Chips", "Poll", "Split Button"],
    ...["Area Chart", "Bar Chart", "Donut Chart", "Sparkline", "Radar Chart", "Radial Chart", "Scatter Chart", "Heatmap"],
    ...["Funnel Chart", "Gauge Chart", "Treemap", "Waterfall Chart", "Sankey Chart", "Candlestick Chart", "Bullet Chart", "Box Plot"],
    ...["Speed Dial", "Action Bar", "Floating Toolbar", "Hold to Confirm", "Swipe to Confirm", "Swipe Row", "Theme Toggle"],
    ...["Filter Builder", "Image Cropper", "Notification Center", "Status Indicator", "Usage Meter", "Countdown"],
    ...["Lightbox", "Morphing Dialog", "Coachmark", "Page Header", "Tree View", "Bottom Tab Bar", "Dock", "Scroll Progress"],
    ...["Timeline", "Carousel", "Sortable List", "Rolling Number", "Image Compare", "Key Value List", "Comparison Table"],
    ...["JSON Viewer", "Audio Player", "Video Player", "Event Calendar", "Gantt", "Kanban", "Org Chart"],
    ...["Leaderboard", "File Manager", "Editable Grid", "Swipe Deck", "Comment Thread", "Activity Feed", "Reaction Bar"],
    ...["Presence Bar", "Live Cursors", "Version History"],
    ...["Marquee", "Bento Grid", "Text Reveal", "Text Shimmer", "Text Scramble", "Text Morph", "Typewriter", "Gradient Text", "Blur Fade"],
    ...["Animated List", "Animated Beam", "Border Beam", "Spotlight Card", "Tilt Card", "Magnetic Button", "Ripple Button", "Shimmer Button", "Dot Pattern"],
    ...["Grid Pattern", "Particles", "Confetti", "Globe", "Device Mock", "Progressive Blur", "Testimonial Card", "Orbiting Circles"],
  ];
  // All headings in one read: a search per name takes most of the 30 seconds on a page this long.
  const headings = await page.getByRole("heading", { level: 2 }).filter({ visible: true }).allInnerTexts();
  expect(components.filter((name) => headings.filter((heading) => heading.trim() === name).length !== 1)).toEqual([]);
  const toggle = page.getByRole("button", { name: "Favorite", exact: true }).first();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("the preview's form, feedback and disclosure components respond", { tag: "@smoke" }, async ({ page }) => {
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

test("the preview's overlays open, trap focus and close with Escape", { tag: "@smoke" }, async ({ page }) => {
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

  await page.getByRole("button", { name: "Options", exact: true }).click();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toBeVisible();
  await page.keyboard.press("Escape");

  const search = page.getByRole("combobox", { name: "Search commands" });
  await search.fill("prof");
  await expect(page.locator("[data-slot=command-item]")).toHaveCount(1);
});

test("the preview's pickers and navigation respond", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/preview");
  await page.getByRole("combobox", { name: "Theme" }).nth(1).click();
  await page.getByRole("option", { name: "Dark" }).click();
  await expect(page.getByRole("combobox", { name: "Theme" }).nth(1)).toHaveText("Dark");

  const country = page.getByRole("combobox", { name: "Country" });
  await country.fill("ja");
  await page.getByRole("option", { name: "Japan" }).click();
  await expect(country).toHaveValue("Japan");

  const volume = page.getByRole("slider", { name: "Volume" }).first();
  await volume.focus();
  await page.keyboard.press("ArrowRight");
  await expect(volume).toHaveAttribute("aria-valuenow", "61");

  await page.getByRole("button", { name: /Due date/ }).first().click();
  await expect(page.getByRole("dialog").getByRole("grid")).toBeVisible();
  await page.keyboard.press("Escape");

  const tabs = page.getByRole("tablist", { name: "Project sections (Line)" });
  await tabs.getByRole("tab", { name: "Activity" }).click();
  await expect(page.getByText("Everything that happened in the project, newest first.")).toBeVisible();

  await page.getByRole("button", { name: "Product" }).click();
  await expect(page.getByRole("link", { name: /Tokens/ })).toBeVisible();
  await page.keyboard.press("Escape");

  const dataTable = page.locator("[data-slot=data-table]");
  await dataTable.getByRole("button", { name: "Amount" }).click();
  await expect(dataTable.getByRole("columnheader", { name: "Amount" })).toHaveAttribute("aria-sort", "ascending");
  await dataTable.getByRole("checkbox", { name: "Select INV-1025" }).check();
  await expect(dataTable.getByRole("status")).toHaveText("1 of 5 selected");

  const pageNav = page.locator("[data-slot=page-nav-bar]");
  const toggle = pageNav.getByRole("button", { name: /On this page/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();

  await page.locator("#stepper").scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById("stepper")?.scrollIntoView({ block: "start" }));
  await expect(page.locator("[data-slot=page-nav] [aria-current=location]")).toHaveText("Stepper");

  await page.getByRole("button", { name: "Open menu" }).click();
  const drawer = page.getByRole("dialog", { name: "Docs" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("link", { name: "Team" }).click();
  await expect(drawer).toBeHidden();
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
      [/Trip dates/, "dialog"],
      ["Open menu", "dialog"],
    ] as const) {
      await page.getByRole("button", { name: open, exact: true }).click();
      await expect(page.getByRole(role)).toBeVisible();
      // Overlays open with a fade (pop-in): axe reads colors mid-fade as too pale, so wait for the animation to end.
      await page.getByRole(role).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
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

test("a long press never selects the words of a button, and fields can still be selected", async ({
  page,
}) => {
  await openPage(page, "/preview");
  const select = (one: Element) => getComputedStyle(one).userSelect;
  const pressable = await page
    .locator("button, [data-slot=button], [role=tab]")
    .evaluateAll((all) =>
      all
        .filter((one) => getComputedStyle(one).userSelect !== "none")
        .map((one) => one.outerHTML.slice(0, 120)),
    );
  expect(pressable).toEqual([]);
  expect(
    await page
      .locator("input[type=text], input:not([type]), textarea")
      .first()
      .evaluate(select),
  ).toBe("text");
});
