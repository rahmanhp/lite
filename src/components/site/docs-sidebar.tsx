"use client";

import { ChevronDownStrokeIcon, ChevronRightStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Shortcut } from "./shortcut";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import type { NavGroup, NavItem } from "@/lib/docs-nav";
import { NAV_TREE } from "@/lib/nav-tree";
import { type PlatformId, PLATFORMS } from "@/lib/platforms";
import { SITE } from "@/lib/site";
import { NavIcon } from "./nav-icons";
import { PlatformPicker, usePlatform } from "./platform-picker";

const t = copy.site.findPage;

/** The rest of the Lite ecosystem, last in the sidebar (each opens in a new tab). */
const ECOSYSTEM = [
  { label: copy.home.ecosystem.icons.title, href: SITE.ecosystem.liteIcons },
  { label: copy.home.ecosystem.logos.title, href: SITE.ecosystem.liteLogos },
  { label: copy.home.ecosystem.fonts.title, href: SITE.ecosystem.liteFonts },
];

const PLATFORM_SECTIONS = ["components", "blocks"];
const PLATFORM_SHORT = Object.fromEntries(PLATFORMS.map(({ id, short }) => [id, short])) as Record<PlatformId, string>;

/** The sections with what a platform has: how to set it up, its components and its blocks. */
function groupsFor(platform: PlatformId): NavGroup[] {
  const { setUp, components, blocks } = NAV_TREE.platforms[platform];
  const own: Record<string, NavGroup> = { components, blocks };
  return NAV_TREE.groups.map((group) => own[group.slug] ?? (group.slug === "get-started" ? { ...group, items: [...group.items, setUp] } : group));
}

function contains(item: NavItem, pathname: string): boolean {
  return item.href === pathname || item.items.some((child) => contains(child, pathname));
}

/** Keeps items whose label (or a child's) matches the query. */
function filterItems(items: NavItem[], query: string): NavItem[] {
  return items.flatMap((item) => {
    if (item.label.toLowerCase().includes(query)) return [item];
    const items = filterItems(item.items, query);
    return items.length > 0 ? [{ ...item, items }] : [];
  });
}

const ROW = "flex min-h-9 items-center gap-3 rounded-md pr-3 text-small transition-colors";
const CURRENT = "aria-[current=page]:bg-primary-subtle aria-[current=page]:text-link";
/** Where the text of a row starts, by how deep it is. A page lines up with the names of the categories above it. */
const INSET = ["pl-3", "pl-6", "pl-13"];
const TEXT = ["font-medium text-fg", "text-fg-muted hover:text-fg", "text-fg-muted hover:text-fg"];

type RowProps = { item: NavItem & { slug?: string }; pathname: string; level: number; forceOpen: boolean; badge?: string };

/** Figma `Site / Sidebar Item`: 36px; Active is `primary-subtle` with `link` text. */
function ItemLink({ item, pathname, level }: Omit<RowProps, "forceOpen">) {
  return (
    <li>
      <NextLink
        href={item.href!}
        prefetch={false}
        aria-current={item.href === pathname ? "page" : undefined}
        // A page right under a section has no icon, so it lines up with the name of the section.
        className={cn(ROW, "py-2 hover:bg-muted", CURRENT, level === 1 ? "pl-10" : INSET[level], TEXT[level])}
      >
        {item.label}
      </NextLink>
    </li>
  );
}

/**
 * Figma `Site / Sidebar Group`: a section or a category with its icon. When it has a page of its own the name opens
 * that page and the arrow shows what is inside; otherwise the whole row does.
 */
function Group({ item, pathname, level, forceOpen, badge }: RowProps) {
  const id = useId();
  const { label, href, items } = item;
  const slug = item.slug ?? href!.split("/").at(-1)!;
  const active = href === pathname;
  const holdsCurrent = contains(item, pathname);
  const [open, setOpen] = useState(holdsCurrent);
  // A new page in another section opens that section (the sidebar stays mounted between docs pages).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (holdsCurrent) setOpen(true);
  }
  const expanded = forceOpen || open;
  const Chevron = expanded ? ChevronDownStrokeIcon : ChevronRightStrokeIcon;
  const toggle = { type: "button", "aria-expanded": expanded, "aria-controls": id, onClick: () => setOpen(!expanded) } as const;
  const name = (
    <>
      <NavIcon slug={slug} className="size-4 shrink-0" />
      <span className="flex-1">{label}</span>
      {badge && <span className="rounded-full bg-muted px-2 py-0.5 text-caption font-normal text-fg-muted">{badge}</span>}
    </>
  );
  return (
    <li>
      {href ? (
        <div className={cn("group/row relative flex items-center rounded-md transition-colors", active ? "bg-primary-subtle" : "hover:bg-muted")}>
          <NextLink
            href={href}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={cn(ROW, "min-w-0 flex-1 py-2 pr-2", INSET[level], active ? "text-link" : TEXT[level], active && level === 0 && "font-medium")}
          >
            {name}
          </NextLink>
          <button
            {...toggle}
            aria-label={copy.docs.catalog.show(label)}
            className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-md hover:text-fg", active ? "text-link" : "text-fg-muted")}
          >
            <Chevron aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : (
        <button {...toggle} className={cn(ROW, "w-full py-2 pr-2.5 text-left hover:bg-muted", INSET[level], TEXT[level])}>
          {name}
          <Chevron aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
        </button>
      )}
      <ul id={id} hidden={!expanded} className="mt-0.5 flex flex-col gap-0.5">
        {/* A closed group holds no links: the tree has over a thousand, too many to repeat in the HTML of every page. */}
        {expanded &&
          items.map((child) =>
            child.items.length > 0 ? (
              <Group key={child.href} item={child} pathname={pathname} level={level + 1} forceOpen={forceOpen} />
            ) : (
              <ItemLink key={child.href} item={child} pathname={pathname} level={level + 1} />
            ),
          )}
      </ul>
    </li>
  );
}

/** The ecosystem group: the same toggle as a docs section, with links that leave the site. */
function EcosystemGroup({ links, forceOpen }: { links: { label: string; href: string }[]; forceOpen: boolean }) {
  const id = useId();
  const [picked, setOpen] = useState(false);
  const open = forceOpen || picked;
  const Chevron = open ? ChevronDownStrokeIcon : ChevronRightStrokeIcon;
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={cn(ROW, "w-full py-2 pr-2.5 text-left hover:bg-muted", INSET[0], TEXT[0])}
      >
        <NavIcon slug="ecosystem" className="size-4 shrink-0" />
        <span className="flex-1">{copy.site.footer.columns.ecosystem}</span>
        <Chevron aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </button>
      <ul id={id} hidden={!open} className="mt-0.5 flex flex-col gap-0.5">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener"
              className={cn(ROW, "py-2 pl-10 hover:bg-muted", TEXT[1])}
            >
              {link.label}
              <span className="sr-only"> {copy.footer.newTab}</span>
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}

/**
 * Figma `Site / Sidebar`: "Find a page" (focus with /) and the platform, then one collapsible group per docs
 * section, then the Lite ecosystem. Components and Blocks list what the picked platform has. The section of the current page starts open. Used inline above 1024px and inside the Nav Drawer up to 1024px.
 */
export function DocsSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const platform = usePlatform();
  const groups = groupsFor(platform);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const ecosystem = ECOSYSTEM.flatMap((link) => (link.href && (!q || link.label.toLowerCase().includes(q)) ? [{ label: link.label, href: link.href }] : []));
  const shown = q
    ? groups.flatMap((group) => {
        const items = filterItems(group.items, q);
        return items.length > 0 || group.label.toLowerCase().includes(q) ? [{ ...group, items: items.length > 0 ? items : group.items }] : [];
      })
    : groups;

  // The current page can be far down a long category. Only the list scrolls, never the page.
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    const current = box?.querySelector<HTMLElement>("[aria-current=page]");
    if (!box || !current) return;
    const [outer, own] = [box.getBoundingClientRect(), current.getBoundingClientRect()];
    if (own.top < outer.top || own.bottom > outer.bottom) box.scrollTop += own.top - outer.top - outer.height / 3;
  }, [pathname]);

  // "/" focuses the visible copy of the field (the inline sidebar or the drawer, never a hidden one).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key !== "/" || target.closest("input, textarea, select, [contenteditable=true]")) return;
      if (!input.current || input.current.offsetParent === null) return;
      event.preventDefault();
      input.current.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <nav aria-label={copy.site.docsNav} className={cn("flex min-h-0 flex-1 flex-col", className)}>
      {/* The search stays put; only the list below it scrolls. */}
      <div className="relative mx-5 mt-6 shrink-0">
        <MagnifyingStrokeIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.placeholder}
          aria-label={t.label}
          aria-keyshortcuts="/"
          className="h-9 w-full rounded-md border border-line bg-bg pr-10 pl-9 text-small text-fg transition-colors placeholder:text-fg-subtle hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <Shortcut keys="/" className="absolute top-1/2 right-2 -translate-y-1/2" />
      </div>
      <PlatformPicker className="mx-5 my-3 w-auto shrink-0" />
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8">
        {shown.length === 0 && ecosystem.length === 0 ? (
          <p className="px-3 py-2 text-small text-fg-muted">{t.empty}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {shown.map((group) => (
              <Group key={group.slug} item={group} pathname={pathname} level={0} forceOpen={q.length > 0} badge={PLATFORM_SECTIONS.includes(group.slug) ? PLATFORM_SHORT[platform] : undefined} />
            ))}
            {ecosystem.length > 0 ? <EcosystemGroup links={ecosystem} forceOpen={q.length > 0} /> : null}
          </ul>
        )}
      </div>
    </nav>
  );
}
