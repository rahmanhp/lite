import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test("a section URL redirects to its first page", async ({ page }) => {
  await page.goto("/get-started");
  await expect(page).toHaveURL("/get-started/overview");
});

test("a sidebar link opens the page without loading the site again", { tag: "@smoke" }, async ({ page, isMobile }) => {
  test.skip(isMobile, "The sidebar is in the drawer; the same links are used there.");
  await openPage(page, "/get-started/overview");
  const loads: string[] = [];
  page.on("request", (request) => request.isNavigationRequest() && loads.push(request.url()));
  const sidebar = page.getByRole("navigation", { name: "Docs" });
  await sidebar.getByRole("link", { name: "Develop" }).click();
  await expect(page).toHaveURL("/get-started/develop");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Develop with Lite");
  // A closed group has no links until it opens.
  await expect(sidebar.getByRole("link", { name: "Color" })).toHaveCount(0);
  await sidebar.getByRole("button", { name: "Foundations" }).click();
  await sidebar.getByRole("link", { name: "Color" }).click();
  await expect(page).toHaveURL("/foundations/color");
  expect(loads).toEqual([]);
});

test("a docs page that does not exist yet is a 404", async ({ page }) => {
  const response = await page.goto("/resources/not-a-page");
  expect(response?.status()).toBe(404);
});

test("the docs page has a breadcrumb, the current page in the sidebar and On this page", { tag: "@smoke" }, async ({ page, isMobile }) => {
  await openPage(page, "/get-started/overview");
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(breadcrumb.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("Overview");

  if (isMobile) {
    // Up to 1024px the sidebar is in the drawer and On this page is the floating card.
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Docs" });
    await expect(drawer.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    await expect(drawer.getByRole("link", { name: /^Lite Logos/ })).toHaveAttribute("href", "https://litelogos.vercel.app");
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await page.getByRole("button", { name: /On this page/ }).click();
    await page.getByRole("link", { name: "Why Lite", exact: true }).click();
    await expect(page).toHaveURL(/#why-lite$/);
  } else {
    const sidebar = page.getByRole("navigation", { name: "Docs" });
    await expect(sidebar.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    // The sidebar ends with the rest of the Lite ecosystem, opening in a new tab.
    for (const [name, href] of [["Lite Icons", "https://liteicons.vercel.app"], ["Lite Logos", "https://litelogos.vercel.app"], ["Lite Fonts", "https://litefonts.vercel.app"]]) {
      const link = sidebar.getByRole("link", { name: new RegExp(`^${name}`) });
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("target", "_blank");
    }
    // Beside On this page: Give feedback (the GitHub form picker) and Discussions, in a new tab.
    await expect(page.getByRole("link", { name: /^Give feedback/ })).toHaveAttribute("href", /rahmanhp\/lite\/issues\/new\/choose$/);
    await expect(page.getByRole("link", { name: /^Ask in Discussions/ })).toHaveAttribute("href", /rahmanhp\/lite\/discussions$/);
    const toc = page.getByRole("navigation", { name: "On this page" }).first();
    await toc.getByRole("link", { name: "The Lite ecosystem" }).click();
    await expect(page).toHaveURL(/#the-lite-ecosystem$/);
    await expect(page.getByRole("heading", { name: "The Lite ecosystem", level: 2 })).toBeInViewport();
  }
});

test("search opens with the keyboard and goes to a page", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/");
  await page.keyboard.press("ControlOrMeta+k");
  const dialog = page.getByRole("dialog", { name: "Search" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("combobox", { name: "Search pages" }).fill("overview");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/get-started/overview");
  await expect(dialog).toBeHidden();
});

test("search finds a section of a page and opens it at that heading", async ({ page }) => {
  await openPage(page, "/");
  await page.keyboard.press("ControlOrMeta+k");
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByRole("combobox", { name: "Search pages" }).fill("is and is not");
  await expect(dialog.getByRole("option", { name: /Personality \/ Is and is not/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/language/personality#is-and-is-not");
});

test("section headings link to themselves and code is highlighted", async ({ page }) => {
  await openPage(page, "/get-started/develop");
  const heading = page.locator("main h2").first();
  const id = await heading.getAttribute("id");
  const name = (await heading.textContent())?.trim();
  await expect(page.getByRole("link", { name: `Link to section: ${name}` })).toHaveAttribute("href", `#${id}`);
  await expect(page.locator('figure[data-slot="code-block"] code span[style*="--liteds-code-"]').first()).toBeAttached();
});

test("the search button opens the same palette", async ({ page }) => {
  await openPage(page, "/get-started/overview");
  await page.getByRole("button", { name: "Search the docs" }).click();
  await expect(page.getByRole("dialog", { name: "Search" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Search" })).toBeHidden();
});

test("the theme switch overrides the system and is remembered", { tag: "@smoke" }, async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openPage(page, "/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
});

test("shortcut hints show only with a keyboard", async ({ page, isMobile }) => {
  await openPage(page, "/get-started/overview");
  const html = page.locator("html");
  if (isMobile) {
    // A touch-only phone: no hints until a hardware key (Tab, a modifier) is pressed.
    await expect(html).toHaveAttribute("data-kbd", "none");
    await page.keyboard.press("Tab");
    await expect(html).toHaveAttribute("data-kbd", /^(mac|ctrl)$/);
  } else {
    await expect(html).toHaveAttribute("data-kbd", /^(mac|ctrl)$/);
    await expect(page.getByRole("button", { name: "Search the docs" }).locator("kbd")).toBeVisible();
  }
});

test("the props table follows React Native, and goes back to the Web one", async ({ page }) => {
  await openPage(page, "/components/web/slider");
  await expect(page.getByRole("cell", { name: "thumbLabels" })).toHaveCount(1);
  await page.getByRole("tab", { name: "React Native" }).click();
  await expect(page.getByRole("cell", { name: "Called when the finger lets go." })).toBeVisible();
  await page.getByRole("tab", { name: "Vue" }).click();
  await expect(page.getByRole("cell", { name: "Called when the finger lets go." })).toHaveCount(0);
});
