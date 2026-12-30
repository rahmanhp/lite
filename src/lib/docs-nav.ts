import { BLOCK_CATEGORIES } from "../content/docs/blocks";
import { COMPONENT_CATEGORIES, componentCategory } from "../content/docs/categories";
import { COMPONENTS } from "../content/docs/components";
import { DOCS, type DocPage, type DocSection } from "../content/docs/nav";
import available from "../content/docs/platform-items.json";
import { PLATFORM_PAGES } from "../content/docs/platforms";
import { blocks } from "../content/blocks";
import { PLATFORM_LABELS, PLATFORMS, type PlatformId } from "./platforms";

export type DocKind = "page" | "components" | "blocks" | "component-category" | "block-category" | "component" | "block";

/** One page with its URL and everything its template shows. */
export type DocEntry = {
  /**
   * What the code and MDX call the page: the path of its MDX file under `src/content/docs/`, such as
   * `components/web/button`. Most blocks and the React Native components have no file: their page is made from the
   * code. A category has its URL without the first slash.
   */
  key: string;
  /** `/web/components/actions/button` */
  href: string;
  kind: DocKind;
  section: DocSection;
  /** The page's own slug: `button`, `actions`, `sign-in`. */
  slug: string;
  label: string;
  title: string;
  description: string;
  badge?: string | readonly string[];
  figma?: string;
  platform?: PlatformId;
  /** The slug of the category of a component, a block or a category page. */
  category?: string;
  /** The pages above it, for the breadcrumb. One without a page of its own has no `href`. */
  parents: { label: string; href: string | null }[];
};

function sectionPages(section: DocSection): DocEntry[] {
  const { slug, label, page } = section;
  const own: DocEntry[] = page
    ? [{ key: slug, href: `/${slug}`, kind: "page", section, slug, label, title: page.title ?? label, description: page.description ?? "", figma: page.figma, parents: [] }]
    : [];
  const parents = [{ label, href: page ? `/${slug}` : null }];
  return [
    ...own,
    ...section.pages
      .filter((item) => item.ready)
      .map((item): DocEntry => {
        const key = `${slug}/${item.slug}`;
        const { figma, badge, description = "", title = item.label } = item;
        return { key, href: `/${key}`, kind: "page", section, slug: item.slug, label: item.label, title, description, badge, figma, parents };
      }),
  ];
}

const sectionOf = (slug: string) => DOCS.find((section) => section.slug === slug)!;

/** The components of a platform. React Native takes the pages of the Web components it has. */
function componentsOf(platform: PlatformId): Omit<DocPage, "ready" | "pages">[] {
  if (platform !== "react-native") return COMPONENTS[platform];
  return COMPONENTS.web.filter(({ slug }) => available.components["react-native"].includes(slug)).map(({ slug, label, description }) => ({ slug, label, description }));
}

function componentPages(platform: PlatformId): DocEntry[] {
  const section = sectionOf("components");
  const root = `/${platform}/components`;
  const pages = componentsOf(platform);
  const base = { section, platform };
  const up = [{ label: section.label, href: root }];
  const lead = PLATFORM_PAGES[platform].components;
  return [
    { ...base, key: `components/${platform}`, href: root, kind: "components", slug: "components", label: section.label, title: section.label, description: lead.description(pages.length), figma: lead.figma, parents: [] },
    ...COMPONENT_CATEGORIES.flatMap(({ slug: category, label, description }): DocEntry[] => {
      const inside = pages.filter((page) => componentCategory(platform, page.slug) === category);
      if (inside.length === 0) return [];
      const href = `${root}/${category}`;
      return [
        { ...base, key: href.slice(1), href, kind: "component-category", slug: category, category, label, title: label, description, parents: up },
        ...inside.map((page): DocEntry => ({
          ...base,
          key: `components/${platform}/${page.slug}`,
          href: `${href}/${page.slug}`,
          kind: "component",
          slug: page.slug,
          category,
          label: page.label,
          title: page.title ?? page.label,
          description: page.description ?? "",
          badge: page.badge,
          figma: page.figma,
          parents: [...up, { label, href }],
        })),
      ];
    }),
  ];
}

function blockPages(platform: PlatformId): DocEntry[] {
  const section = sectionOf("blocks");
  const root = `/${platform}/blocks`;
  const have: string[] = available.blocks[platform];
  const base = { section, platform };
  const up = [{ label: section.label, href: root }];
  const lead = PLATFORM_PAGES[platform].blocks;
  return [
    { ...base, key: `blocks/${platform}`, href: root, kind: "blocks", slug: "blocks", label: section.label, title: section.label, description: lead.description(have.length), figma: lead.figma, parents: [] },
    ...BLOCK_CATEGORIES.flatMap(({ slug: category, label, description, figma, blocks: all }): DocEntry[] => {
      const inside = all.filter(({ slug }) => have.includes(slug));
      if (inside.length === 0) return [];
      const href = `${root}/${category}`;
      return [
        { ...base, key: href.slice(1), href, kind: "block-category", slug: category, category, label, title: label, description, figma: platform === "web" ? figma : undefined, parents: up },
        ...inside.map((block): DocEntry => ({
          ...base,
          key: `blocks/${platform}/${block.slug}`,
          href: `${href}/${block.slug}`,
          kind: "block",
          slug: block.slug,
          category,
          label: block.label,
          title: block.label,
          description: blockDescription(block.slug, platform),
          parents: [...up, { label, href }],
        })),
      ];
    }),
  ];
}

/** `lead` in `blocks.ts` when a block has one; otherwise its short line and the platform it is for. */
function blockDescription(slug: string, platform: PlatformId) {
  const lead = (blocks.leads as Record<string, string>)[slug];
  return lead ?? blocks.lead(blockLine(slug), PLATFORM_LABELS[platform]);
}

/** The short line that says what a block shows: "Email and password with SSO". */
export function blockLine(slug: string) {
  const header = (blocks.headers as Record<string, readonly [string, string]>)[slug];
  if (!header) throw new Error(`No line for the block ${slug}. Add it to src/content/blocks.ts.`);
  return header[1];
}

/** How to set Lite up on a platform: `/android/get-started`. It has no place of its own in the breadcrumb but Get Started. */
function setUpPage(platform: PlatformId): DocEntry {
  const section = sectionOf("get-started");
  const { label, title, description } = PLATFORM_PAGES[platform].setUp;
  return {
    key: `get-started/${platform}`,
    href: `/${platform}/get-started`,
    kind: "page",
    section,
    slug: platform,
    label,
    title,
    description,
    platform,
    parents: [{ label: section.label, href: "/get-started" }],
  };
}

const first = DOCS.findIndex((section) => section.platform);
const BEFORE = DOCS.slice(0, first);
const AFTER = DOCS.slice(first).filter((section) => !section.platform);

/** The pages in sidebar order as someone sees them who picked this platform. */
const orderFor = (platform: PlatformId): DocEntry[] => [
  ...BEFORE.flatMap((section) => (section.slug === "get-started" ? [...sectionPages(section), setUpPage(platform)] : sectionPages(section))),
  ...componentPages(platform),
  ...blockPages(platform),
  ...AFTER.flatMap(sectionPages),
];

const ORDER = Object.fromEntries(PLATFORMS.map(({ id }) => [id, orderFor(id)])) as Record<PlatformId, DocEntry[]>;

/** Every page of the docs. The shared pages come first, then those of each platform. */
export const READY_DOCS: DocEntry[] = [
  ...ORDER.web.filter((entry) => !entry.platform),
  ...PLATFORMS.flatMap(({ id }) => ORDER[id].filter((entry) => entry.platform)),
];

const BY_KEY = new Map(READY_DOCS.map((entry) => [entry.key, entry]));
const BY_HREF = new Map(READY_DOCS.map((entry) => [entry.href, entry]));

export function getDoc(key: string) {
  return BY_KEY.get(key) ?? null;
}

export function getDocByHref(href: string) {
  return BY_HREF.get(href) ?? null;
}

/** The URL of a page if it is ready, otherwise `null` (so nothing links to a page that does not exist yet). */
export function docHref(key: string) {
  return BY_KEY.get(key)?.href ?? null;
}

/** The sidebar label of any page or section in the tree (ready or not), e.g. `resources/license` → "License". */
export function docLabel(key: string) {
  const entry = BY_KEY.get(key);
  if (entry) return entry.label;
  const [sectionSlug, slug] = key.split("/");
  const section = DOCS.find((item) => item.slug === sectionSlug);
  if (!section) throw new Error(`Unknown docs section: ${key}`);
  if (!slug) return section.label;
  const page = section.pages.find((item) => item.slug === slug);
  if (!page) throw new Error(`Unknown docs page: ${key}`);
  return page.label;
}

/** Where a section link goes: its own page, or the first page inside. Components and Blocks open on the web. */
export function sectionHref(slug: string) {
  return ORDER.web.find((entry) => entry.section.slug === slug)?.href ?? null;
}

export function getPager(entry: DocEntry) {
  const order = ORDER[entry.platform ?? "web"];
  const index = order.indexOf(entry.platform ? entry : order.find((one) => one.key === entry.key)!);
  return { prev: order[index - 1] ?? null, next: order[index + 1] ?? null };
}

/** The pages in the category of an entry, or in the category that an entry is. */
export function inCategory({ platform, section, category }: DocEntry) {
  return ORDER[platform!].filter((entry) => entry.section.slug === section.slug && entry.category === category && (entry.kind === "component" || entry.kind === "block"));
}

/** The categories of Components or Blocks on a platform, with their pages. */
export function categoriesOf(platform: PlatformId, kind: "components" | "blocks") {
  const own = kind === "components" ? "component-category" : "block-category";
  return ORDER[platform].filter((entry) => entry.kind === own).map((entry) => ({ entry, pages: inCategory(entry) }));
}

/** The pages as a tree of labels and URLs, for the sidebar and search. `npm run nav` writes it to `nav-tree.json`. */
export type NavItem = { label: string; href: string | null; items: NavItem[] };
export type NavGroup = NavItem & { slug: string };
export type NavTree = {
  /** The sections. Components and Blocks are empty here: their categories come from `platforms`. */
  groups: NavGroup[];
  platforms: Record<PlatformId, { setUp: NavItem; components: NavGroup; blocks: NavGroup }>;
};

const leaf = ({ label, href }: DocEntry): NavItem => ({ label, href, items: [] });

export function getNavTree(): NavTree {
  const groups = DOCS.map((section): NavGroup => {
    const pages = section.platform ? [] : sectionPages(section);
    return { slug: section.slug, label: section.label, href: section.page || section.platform ? sectionHref(section.slug) : null, items: pages.filter((entry) => entry.key !== section.slug).map(leaf) };
  });
  const branch = (platform: PlatformId, kind: "components" | "blocks"): NavGroup => ({
    slug: kind,
    label: sectionOf(kind).label,
    href: `/${platform}/${kind}`,
    items: categoriesOf(platform, kind).map(({ entry, pages }) => ({ ...leaf(entry), items: pages.map(leaf) })),
  });
  const platforms = PLATFORMS.map(({ id }) => [id, { setUp: leaf(setUpPage(id)), components: branch(id, "components"), blocks: branch(id, "blocks") }]);
  return { groups, platforms: Object.fromEntries(platforms) };
}

/**
 * Every old address and every short one, for `vercel.json`, because a static export has no redirects of its own (`npm
 * run nav` writes them, a unit test compares them). `:name(a|b)` keeps it at one line for each category.
 */
export function docsRedirects() {
  const go = (source: string, destination: string, permanent = false) => ({ source, destination, permanent });
  const sections = DOCS.flatMap((section) => {
    if (section.page) return [go(`/${section.slug}/overview`, `/${section.slug}`, true)];
    const to = sectionHref(section.slug)!;
    return [go(`/${section.slug}`, to), ...(section.platform ? [go(`/${section.slug}/overview`, to, true)] : [])];
  });
  const platforms = PLATFORMS.map(({ id }) => go(`/${id}`, `/${id}/get-started`));
  // Until 0.0.2: /components/web/button, /blocks/authentication.
  const components = PLATFORMS.filter(({ id }) => id !== "react-native").flatMap(({ id }) => [
    go(`/components/${id}`, `/${id}/components`, true),
    ...categoriesOf(id, "components").map(({ entry, pages }) => go(`/components/${id}/:name(${pages.map((page) => page.slug).join("|")})`, `${entry.href}/:name`, true)),
  ]);
  const old = categoriesOf("web", "blocks").map(({ entry }) => entry.slug);
  return [...sections, ...platforms, ...components, go(`/blocks/:category(${old.join("|")})`, "/web/blocks/:category", true)];
}
