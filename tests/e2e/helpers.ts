import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";

type Item = { href: string | null; items: Item[] };
const TREE = JSON.parse(readFileSync("src/content/docs/nav-tree.json", "utf8")) as {
  groups: Item[];
  platforms: Record<string, Record<"setUp" | "components" | "blocks", Item>>;
};

const hrefs = (item: Item): string[] => [...(item.href ? [item.href] : []), ...item.items.flatMap(hrefs)];
/** The pages of a section that are made from the code all have one template: its own page, each category and one page inside. */
const sample = (section: Item) => [section.href!, ...section.items.flatMap((category) => [category.href!, category.items[0].href!])];

/**
 * The public routes that the page, layout and accessibility tests cover, from the tree of the docs (`npm run nav`), so a
 * new page is in here by itself. It has every page that someone wrote and every Web block. The code of a native block and
 * a React Native component come from one template, so one of each category stands for the rest.
 */
export const ROUTES: string[] = [
  ...new Set([
    "/",
    ...TREE.groups.flatMap(hrefs),
    ...Object.entries(TREE.platforms).flatMap(([platform, { setUp, components, blocks }]) => [
      ...hrefs(setUp),
      ...(platform === "react-native" ? sample(components) : hrefs(components)),
      ...(platform === "web" ? hrefs(blocks) : sample(blocks)),
    ]),
  ]),
];

/** One route per kind of page: the ones the smoke set (`@smoke`) checks on every push to `dev`. */
const SMOKE_ROUTES: readonly string[] = [
  "/",
  "/get-started",
  "/foundations/color",
  "/tools/theme-editor",
  "/components/web",
  "/components/web/actions",
  "/components/web/actions/button",
  "/blocks/web/authentication/sign-in",
  "/blocks/ios/authentication/sign-in",
];

/** Tags a per-route test as `@smoke` when its route is in the smoke set. */
export const smokeTag = (path: string) => (SMOKE_ROUTES.includes(path) ? ["@smoke"] : []);

/** Opens a page with Vercel's scripts stubbed (they only exist on Vercel) and waits for it to hydrate. */
export async function openPage(page: Page, path: string) {
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  // A page with a lot on it, such as /preview, can be quiet on the network before React has taken over every button.
  await page.waitForFunction(() =>
    [...document.querySelectorAll("button")].every((button) => Object.keys(button).some((key) => key.startsWith("__reactProps"))),
  );
}

/** An example on a component page, by its label: the live preview at the top (a group) or a smaller one below it (a figure). */
export const example = (page: Page, name: string | RegExp) => page.getByRole("figure", { name }).or(page.getByRole("group", { name }));
