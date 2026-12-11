import type { Page } from "@playwright/test";

/** Every public route. Add new pages here so the page, layout and accessibility tests cover them. */
export const ROUTES = [
  "/",
  "/get-started/overview",
  "/get-started/whats-new",
  "/get-started/design",
  "/get-started/develop",
  "/language/principles",
  "/language/personality",
  "/language/visual-style",
  "/language/brand-assets",
  "/practices/accessibility",
  "/practices/writing",
  "/practices/handoff",
  "/practices/patterns",
  "/practices/design-tokens",
  "/foundations/overview",
  "/foundations/color",
  "/foundations/typography",
  "/foundations/layout",
  "/foundations/shapes",
  "/foundations/elevation",
  "/foundations/materials",
  "/foundations/motion",
  "/foundations/iconography",
  "/components/overview",
  "/components/web",
  "/components/web/button",
  "/components/ios",
  "/components/macos",
  "/components/android",
  "/components/windows",
  "/blocks/overview",
  "/blocks/authentication",
  "/blocks/onboarding",
  "/blocks/dashboard",
  "/blocks/data-and-settings",
  "/blocks/marketing",
  "/blocks/app-patterns",
  "/blocks/adaptive",
  "/tools/overview",
  "/tools/palette-generator",
  "/tools/contrast-checker",
  "/tools/type-scale",
  "/tools/token-converter",
  "/tools/theme-editor",
  "/resources/figma-kits",
  "/resources/figma-plugins",
  "/resources/lite-icons",
  "/resources/lite-logos",
  "/resources/changelog",
  "/resources/license",
  "/resources/terms",
  "/resources/privacy",
] as const;

/** Opens a page with Vercel's scripts stubbed (they only exist on Vercel) and waits for it to hydrate. */
export async function openPage(page: Page, path: string) {
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}
