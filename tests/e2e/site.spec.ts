import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test("short and old URLs lead to the page", async ({ page }) => {
  for (const [from, to] of [
    ["/resources/overview", "/resources"],
    ["/resources/privacy", "/legal/privacy"],
    ["/components", "/components/web"],
    ["/ios", "/setup/ios"],
    ["/get-started/overview", "/get-started"],
    ["/components/web/button", "/components/web/actions/button"],
    ["/blocks/authentication", "/blocks/web/authentication"],
  ]) {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  }
});

test("another platform keeps the page, and the sidebar follows", { tag: "@smoke" }, async ({ page, isMobile }) => {
  await openPage(page, "/components/web/forms/switch");
  if (isMobile) {
    await page.locator("main").getByRole("combobox", { name: "Platform" }).click();
    await page.getByRole("option", { name: "iOS and iPadOS" }).click();
  } else {
    await page.getByRole("navigation", { name: "Platforms" }).getByRole("link", { name: "iOS and iPadOS" }).click();
  }
  // A Switch is a Toggle on iOS.
  await expect(page).toHaveURL("/components/ios/forms/toggle");
  if (isMobile) return;
  const sidebar = page.getByRole("navigation", { name: "Docs" }).first();
  await expect(sidebar.getByRole("link", { name: "Toggle", exact: true })).toHaveAttribute("aria-current", "page");
  // On a page that every platform shares, the pick only changes what the sidebar lists.
  await sidebar.getByRole("button", { name: "Show Foundations" }).click();
  await sidebar.getByRole("link", { name: "Color" }).click();
  await expect(page).toHaveURL("/foundations/color");
  await sidebar.getByRole("combobox", { name: "Platform" }).click();
  await page.getByRole("option", { name: "Android" }).click();
  await expect(page).toHaveURL("/foundations/color");
  await expect(sidebar.getByRole("link", { name: /^Components/ })).toHaveAttribute("href", "/components/android");
});

test("the header has the same sections on every page and marks the current one", async ({ page, isMobile }) => {
  test.skip(isMobile, "On a phone the sections are in the drawer.");
  for (const path of ["/", "/foundations/color", "/components/ios/forms/toggle", "/legal/privacy"]) {
    await openPage(page, path);
    const nav = page.getByRole("navigation", { name: "Main", exact: true });
    await expect(nav.getByRole("link")).toHaveText(["Get Started", "Language", "Practices", "Foundations", "Components", "Blocks", "Tools", "Resources"]);
    const current = { "/foundations/color": "Foundations", "/components/ios/forms/toggle": "Components" }[path];
    await expect(nav.locator("[aria-current]")).toHaveText(current ? [current] : []);
  }
});

test("a breadcrumb leads to the page of the section", async ({ page }) => {
  await openPage(page, "/language/personality");
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Language" }).click();
  await expect(page).toHaveURL("/language");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Design language");
  await page.locator("main").getByRole("link", { name: "Personality" }).first().click();
  await expect(page).toHaveURL("/language/personality");
});

test("a category opens in place on the Components page", async ({ page }) => {
  await openPage(page, "/components/web");
  const main = page.locator("main");
  await expect(main.getByRole("link", { name: "Checkbox", exact: true })).toHaveCount(0);
  await main.getByRole("button", { name: "Show Forms" }).click();
  await expect(main.getByRole("link", { name: "Checkbox", exact: true })).toBeVisible();
  await main.getByRole("link", { name: "Forms", exact: true }).click();
  await expect(page).toHaveURL("/components/web/forms");
});

test("a native block shows its own code", async ({ page }) => {
  await openPage(page, "/blocks/windows/authentication/sign-in");
  const preview = page.getByRole("region", { name: "Sign in preview" });
  await preview.getByRole("tab", { name: "Code" }).click();
  await expect(preview.locator("pre").first()).toContainText("LiteSignInBlock");
});

test("a sidebar link opens the page without loading the site again", { tag: "@smoke" }, async ({ page, isMobile }) => {
  test.skip(isMobile, "The sidebar is in the drawer; the same links are used there.");
  await openPage(page, "/get-started");
  const loads: string[] = [];
  page.on("request", (request) => request.isNavigationRequest() && loads.push(request.url()));
  const sidebar = page.getByRole("navigation", { name: "Docs" }).first();
  await sidebar.getByRole("link", { name: "Develop" }).click();
  await expect(page).toHaveURL("/get-started/develop");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Develop with Lite");
  // A closed group has no links until it opens.
  await expect(sidebar.getByRole("link", { name: "Color" })).toHaveCount(0);
  await sidebar.getByRole("button", { name: "Show Foundations" }).click();
  await sidebar.getByRole("link", { name: "Color" }).click();
  await expect(page).toHaveURL("/foundations/color");
  expect(loads).toEqual([]);
});

test("a docs page that does not exist yet is a 404", async ({ page }) => {
  const response = await page.goto("/resources/not-a-page");
  expect(response?.status()).toBe(404);
});

test("the docs page has a breadcrumb, the current page in the sidebar and On this page", { tag: "@smoke" }, async ({ page, isMobile }) => {
  await openPage(page, "/get-started");
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(breadcrumb.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("Get Started");

  if (isMobile) {
    // Up to 1024px the sidebar is in the drawer and On this page is the floating card.
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Docs" });
    await expect(drawer.getByRole("link", { name: "Get Started" })).toHaveAttribute("aria-current", "page");
    await drawer.getByRole("button", { name: "Lite ecosystem" }).click();
    await expect(drawer.getByRole("link", { name: /^Lite Logos/ })).toHaveAttribute("href", "https://litelogos.vercel.app");
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await page.getByRole("button", { name: /On this page/ }).click();
    await page.getByRole("link", { name: "Why Lite", exact: true }).click();
    await expect(page).toHaveURL(/#why-lite$/);
  } else {
    const sidebar = page.getByRole("navigation", { name: "Docs" }).first();
    await expect(sidebar.getByRole("link", { name: "Get Started" })).toHaveAttribute("aria-current", "page");
    // The sidebar ends with the rest of the Lite ecosystem, opening in a new tab.
    await sidebar.getByRole("button", { name: "Lite ecosystem" }).click();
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
  await dialog.getByRole("combobox", { name: "Search pages" }).fill("get started");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/get-started");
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
  await openPage(page, "/get-started");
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
  await openPage(page, "/get-started");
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

test("the picked platform stays on every page", { tag: "@smoke" }, async ({ page, isMobile }) => {
  await openPage(page, "/components/ios/actions/button");
  await expect.poll(async () => (await page.context().cookies()).find(({ name }) => name === "liteds-platform")?.value).toBe("ios");
  // A page that all platforms share, loaded from scratch.
  await openPage(page, "/resources/changelog");
  if (!isMobile) {
    const sidebar = page.getByRole("navigation", { name: "Docs" }).first();
    await expect(sidebar.getByRole("combobox", { name: "Platform" })).toContainText("iOS and iPadOS");
    await expect(sidebar.getByRole("link", { name: "Setup", exact: true })).toHaveAttribute("href", "/setup/ios");
  }
  for (const section of ["setup", "components", "blocks"]) {
    await page.goto(`/${section}`);
    await expect(page).toHaveURL(`/${section}/ios`);
  }
  // The address wins over the pick.
  await page.goto("/components/web/actions/button");
  await expect(page).toHaveURL("/components/web/actions/button");
  await expect.poll(async () => (await page.context().cookies()).find(({ name }) => name === "liteds-platform")?.value).toBe("web");
  await page.goto("/components");
  await expect(page).toHaveURL("/components/web");
});

test("a touch never focuses the field of the search or the menu by itself", { tag: "@smoke" }, async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 800 } });
  const page = await context.newPage();
  // Some phones say that they have a mouse.
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (query) => real(query.includes("pointer: fine") ? "all" : query);
  });
  await openPage(page, "/get-started");
  await expect(page.locator("html")).toHaveAttribute("data-kbd", /^(mac|ctrl)$/);
  for (const [button, dialog, field] of [
    ["Search the docs", "Search", "combobox"],
    ["Open menu", "Docs", "searchbox"],
  ] as const) {
    await page.getByRole("button", { name: button }).tap();
    const open = page.getByRole("dialog", { name: dialog });
    await expect(open).toBeFocused();
    await open.getByRole(field).first().tap();
    await expect(open.getByRole(field).first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(open).toBeHidden();
  }
  await context.close();
});
