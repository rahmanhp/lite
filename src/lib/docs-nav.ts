import { DOCS, type DocPage, type DocSection } from "../content/docs/nav";

/**
 * Phase 0 gate: the full site (new Home, docs, tools) is built on every deployment except production, which keeps the
 * coming-soon page until the full release. Vercel sets VERCEL_ENV at build time; locally it is unset (full site).
 */
export function isFullSite() {
  return process.env.VERCEL_ENV !== "production";
}

/** One page with its full path, e.g. `{ key: "components/web/button", section, page, crumbs }`. */
export type DocEntry = {
  /** Path without the leading slash, also the MDX file path under `src/content/docs/`. */
  key: string;
  href: string;
  section: DocSection;
  page: DocPage;
  /** Labels between the section and the page (for nested pages), for the breadcrumb. */
  parents: string[];
};

function flatten(section: DocSection, pages: DocPage[], prefix: string[], parents: string[]): DocEntry[] {
  return pages.flatMap((page) => {
    const path = [...prefix, page.slug];
    const key = [section.slug, ...path].join("/");
    const own: DocEntry[] = page.ready ? [{ key, href: `/${key}`, section, page, parents }] : [];
    return [...own, ...flatten(section, page.pages ?? [], path, [...parents, page.label])];
  });
}

/** Every ready page in sidebar order (the order Prev/Next follows). */
export const READY_DOCS: DocEntry[] = DOCS.flatMap((section) => flatten(section, section.pages, [], []));

const BY_KEY = new Map(READY_DOCS.map((entry) => [entry.key, entry]));

export function getDoc(key: string) {
  return BY_KEY.get(key) ?? null;
}

/** The URL of a page if it is ready, otherwise `null` (so nothing links to a page that does not exist yet). */
export function docHref(key: string) {
  return BY_KEY.get(key)?.href ?? null;
}

/** The sidebar label of any page or section in the tree (ready or not), e.g. `resources/license` → "License". */
export function docLabel(key: string) {
  const [sectionSlug, ...path] = key.split("/");
  const section = DOCS.find((item) => item.slug === sectionSlug);
  if (!section) throw new Error(`Unknown docs section: ${key}`);
  let label = section.label;
  let pages = section.pages;
  for (const slug of path) {
    const page = pages.find((item) => item.slug === slug);
    if (!page) throw new Error(`Unknown docs page: ${key}`);
    label = page.label;
    pages = page.pages ?? [];
  }
  return label;
}

/** The first ready page of a section, the target of its section link (`/foundations` → `/foundations/overview`). */
export function sectionHref(slug: string) {
  return READY_DOCS.find((entry) => entry.section.slug === slug)?.href ?? null;
}

export function getPager(key: string) {
  const index = READY_DOCS.findIndex((entry) => entry.key === key);
  return { prev: READY_DOCS[index - 1] ?? null, next: READY_DOCS[index + 1] ?? null };
}

/** A serializable tree of ready pages for the sidebar and search (client components). */
export type NavItem = { label: string; href: string | null; items: NavItem[] };
export type NavGroup = { slug: string; label: string; href: string | null; items: NavItem[] };

function toItems(section: DocSection, pages: DocPage[], prefix: string[]): NavItem[] {
  return pages
    .map((page) => {
      const path = [...prefix, page.slug];
      return {
        label: page.label,
        href: page.ready ? `/${[section.slug, ...path].join("/")}` : null,
        items: toItems(section, page.pages ?? [], path),
      };
    })
    .filter((item) => item.href || item.items.length > 0);
}

export function getNavTree(): NavGroup[] {
  return DOCS.map((section) => ({
    slug: section.slug,
    label: section.label,
    href: sectionHref(section.slug),
    items: toItems(section, section.pages, []),
  })).filter((group) => group.items.length > 0);
}

/** `/section` → its first page, for next.config.ts (none on production, where the docs are not built yet). */
export function sectionRedirects() {
  if (!isFullSite()) return [];
  return DOCS.flatMap((section) => {
    const destination = sectionHref(section.slug);
    return destination ? [{ source: `/${section.slug}`, destination, permanent: false }] : [];
  });
}
