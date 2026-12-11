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
] as const;

/** Opens a page with Vercel's scripts stubbed (they only exist on Vercel) and waits for it to hydrate. */
export async function openPage(page: Page, path: string) {
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}
