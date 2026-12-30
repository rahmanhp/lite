import { NAV_TREE } from "./nav-tree";
import { type PlatformId, platformOf, SAME_CONTROL } from "./platforms";

const pages = new Map<PlatformId, Set<string>>();

/** The URLs of the components and blocks of a platform, collected the first time someone asks. */
function pagesOf(platform: PlatformId) {
  const known = pages.get(platform);
  if (known) return known;
  const { components, blocks } = NAV_TREE.platforms[platform];
  const urls = [components, blocks].flatMap((group) => [group.href!, ...group.items.flatMap((category) => [category.href!, ...category.items.map((page) => page.href!)])]);
  const found = new Set(urls);
  pages.set(platform, found);
  return found;
}

/**
 * The same page on another platform: the same control, also under another name (a Switch is a Toggle on iOS), else its
 * category, else all the components or blocks. A page that is the same for every platform gives null.
 */
export function onPlatform(pathname: string, platform: PlatformId): string | null {
  const from = platformOf(pathname);
  if (!from) return null;
  const [, , section, category, slug] = pathname.split("/");
  const root = `/${platform}/${section}`;
  if (section === "get-started" || !category) return root;
  const urls = pagesOf(platform);
  if (slug) {
    const same = section === "components" ? SAME_CONTROL.find((names) => names[from] === slug) : undefined;
    // A name in the list stands for what the list says there, even when a control with the same name exists.
    const taken = section === "components" && !same && SAME_CONTROL.some((names) => names[platform] === slug);
    const name = same ? same[platform] : taken ? undefined : slug;
    const found = name && [...urls].find((url) => url.startsWith(`${root}/`) && url.split("/").length === 5 && url.endsWith(`/${name}`));
    if (found) return found;
  }
  return urls.has(`${root}/${category}`) ? `${root}/${category}` : root;
}
