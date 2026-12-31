import { expect, test } from "@playwright/test";

const BUTTON = "/components/web/actions/button";
const SIGN_IN = "/blocks/web/authentication/sign-in";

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

  test("the explanation of a part that fills the preview is not cut off", async ({ page, isMobile }) => {
    test.skip(isMobile, "On a touch screen the legend under the preview explains the parts.");
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/blocks/web/screen-states/offline");
    await page.getByText("Changes on this device").hover();
    const tip = page.locator('[data-slot="preview-tip"]');
    await expect(tip).toContainText("Card");
    const whole = await tip.evaluate((node: HTMLElement) => {
      node.style.pointerEvents = "auto";
      const { left, bottom } = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(left + 8, bottom - 4));
    });
    expect(whole).toBe(true);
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
    // It gets there softly.
    await expect.poll(async () => Math.round((await content.boundingBox())!.width)).toBe(375);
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
    await expect.poll(async () => (await preview.locator("[data-device]").boundingBox())!.width).toBeLessThanOrEqual(343);
  });

  test("a part in the picture of a block opens the page of its component", async ({ page, isMobile }) => {
    // A tap picks the part; the legend has the link then.
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(SIGN_IN.replace("/web/", "/ios/"));
    const preview = page.getByRole("region", { name: "Sign in preview" });
    const field = (await preview.locator('[data-device] [data-slot="input"]').first().boundingBox())!;
    const [x, y] = [field.x + field.width / 2, field.y + field.height / 2];
    if (isMobile) {
      await page.touchscreen.tap(x, y);
      await preview.getByRole("button", { name: "Text field" }).click();
      await page.getByRole("link", { name: "Open Text field" }).click();
    } else {
      await page.mouse.move(x, y);
      await expect(preview.locator('[data-slot="preview-tip"]')).toContainText("Text field");
      await page.mouse.click(x, y);
    }
    await expect(page).toHaveURL("/components/ios/forms/text-field");
  });

  test("a block on the web works in its preview", async ({ page }) => {
    await page.goto(SIGN_IN);
    const box = page.getByRole("region", { name: "Sign in preview" }).getByRole("checkbox");
    const before = await box.isChecked();
    await box.click();
    await expect(box).toBeChecked({ checked: !before });
    await expect(page).toHaveURL(SIGN_IN);
  });

  test("every kind of page has its preview, its prompt and more pages", async ({ page }) => {
    for (const [href, more] of [
      ["/components/web/feedback/badge", "More components"],
      ["/components/windows/forms/combo-box", "More components"],
      ["/components/react-native/ai-chat/message", "More components"],
      ["/blocks/android/shop/cart", "More blocks"],
      ["/blocks/macos/onboarding/whats-new", "More blocks"],
    ]) {
      await page.goto(href);
      await expect(page.getByRole("group", { name: "Device" }), href).toBeVisible();
      for (const name of ["Prompt", more]) await expect(page.getByRole("heading", { name, exact: true }), href).toBeVisible();
      await expect(page.getByRole("group", { name: "Page actions" }).getByRole("button", { name: "Copy prompt" }), href).toBeVisible();
    }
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

  test("the devices sit beside the theme button on every platform, and leave with the Code tab", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    for (const platform of ["web", "ios", "macos", "android", "windows", "react-native"]) {
      await page.goto(`/components/${platform}/actions/button`);
      const devices = page.getByRole("group", { name: "Device" });
      const [own, theme] = [(await devices.boundingBox())!, (await page.getByRole("button", { name: /^Show this preview in/ }).boundingBox())!];
      expect(theme.y, platform).toBeCloseTo(own.y, 0);
      expect(theme.x - own.x - own.width, platform).toBeCloseTo(8, 0);
      await page.getByRole("tab", { name: "Code", exact: true }).first().click();
      await expect(devices).toBeHidden();
    }
  });

  test("the prompt, the code and the page can be copied and opened in an app @smoke", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium lets a test read the clipboard.");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const copied = () => page.evaluate(() => navigator.clipboard.readText());
    await page.goto(BUTTON);
    const actions = page.getByRole("group", { name: "Page actions" });
    await actions.getByRole("button", { name: "Copy prompt" }).click();
    await expect.poll(copied).toContain("npx @liteds/cli add button");
    await actions.getByRole("button", { name: "Copy code" }).click();
    await expect.poll(copied).toContain("import");
    await actions.getByRole("button", { name: "Copy page" }).click();
    await expect.poll(copied).toMatch(/^# Button\n/);
    expect(await copied()).toContain("## Props");
    await expect(actions.getByRole("link", { name: /ChatGPT/ })).toHaveAttribute("href", /^https:\/\/chatgpt\.com\/\?q=Add%20the%20Lite%20Button/);
    await actions.getByRole("button", { name: "Share" }).click();
    await page.getByRole("menuitem", { name: "Copy link" }).click();
    await expect.poll(copied).toMatch(new RegExp(`${BUTTON}$`));
    // The networks are links that open in a new tab, with the address of this page in them.
    await context.route((url) => url.hostname !== "localhost", (route) => route.fulfill({ contentType: "text/html", body: "" }));
    for (const [name, start] of [
      ["X", "https://x.com/intent/post?url="],
      ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url="],
      ["Reddit", "https://www.reddit.com/submit?url="],
      ["WhatsApp", "https://wa.me/?text="],
      ["Telegram", "https://t.me/share/url?url="],
      ["Facebook", "https://www.facebook.com/sharer/sharer.php?u="],
    ]) {
      await actions.getByRole("button", { name: "Share" }).click();
      const item = page.getByRole("menuitem", { name: `${name} (opens` });
      const href = (await item.getAttribute("href"))!;
      expect(href.startsWith(start)).toBe(true);
      expect(href).toContain(encodeURIComponent(BUTTON));
      const [opened] = await Promise.all([context.waitForEvent("page"), item.click()]);
      await opened.close();
      await expect(page.getByRole("menu")).toBeHidden();
    }
  });
});
