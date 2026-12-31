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
import { SITE } from "@/lib/site";
import { usePlatform } from "@/lib/use-platform";
import { Collapse } from "./motion";
import { NavIcon } from "./nav-icons";
import { PlatformPicker } from "./platform-picker";

const t = copy.site.findPage;

/** The rest of the Lite ecosystem, last in the sidebar (each opens in a new tab). */
const ECOSYSTEM = [
  { label: copy.home.ecosystem.fonts.title, href: SITE.ecosystem.liteFonts },
  { label: copy.home.ecosystem.icons.title, href: SITE.ecosystem.liteIcons },
  { label: copy.home.ecosystem.logos.title, href: SITE.ecosystem.liteLogos },
];

/** Components and Blocks have no pages of their own here: they stand for the block of the picked platform. */
const PLATFORM_AT = NAV_TREE.groups.findIndex((group) => group.slug === "components");
const BEFORE = NAV_TREE.groups.slice(0, PLATFORM_AT);
const AFTER = NAV_TREE.groups.slice(PLATFORM_AT + 2);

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
/** Where the text of a row starts, by how deep it is. What is right under a section lines up with its name. */
const INSET = ["pl-3", "pl-10", "pl-13"];
const TEXT = ["font-medium text-fg", "text-fg-muted hover:text-fg", "text-fg-muted hover:text-fg"];

type RowProps = { item: NavItem & { slug?: string }; pathname: string; level: number; forceOpen: boolean };

/** Figma `Site / Sidebar Item`: 36px; Active is `primary-subtle` with `link` text. */
function ItemLink({ item, pathname, level }: Omit<RowProps, "forceOpen">) {
  return (
    <li>
      <NextLink
        href={item.href!}
        prefetch={false}
        aria-current={item.href === pathname ? "page" : undefined}
        className={cn(ROW, "py-2 hover:bg-muted", CURRENT, INSET[level], TEXT[level])}
      >
        {level === 0 && <NavIcon slug={item.slug!} className="size-4 shrink-0" />}
        {item.label}
      </NextLink>
    </li>
  );
}

/**
 * Figma `Site / Sidebar Group`: a section or a category with its icon. When it has a page of its own the name opens
 * that page and the arrow shows what is inside; otherwise the whole row does.
 */
function Group({ item, pathname, level, forceOpen }: RowProps) {
  const id = useId();
  const { label, href, items } = item;
  const active = href === pathname;
  const holdsCurrent = contains(item, pathname);
  const [open, setOpen] = useState(holdsCurrent);
  const [moves, setMoves] = useState(false);
  // A new page in another section opens that section (the sidebar stays mounted between docs pages).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setMoves(false);
    if (holdsCurrent) setOpen(true);
  }
  const expanded = forceOpen || open;
  const Chevron = expanded ? ChevronDownStrokeIcon : ChevronRightStrokeIcon;
  const toggle = { type: "button", "aria-expanded": expanded, "aria-controls": id, onClick: () => {
    setMoves(true);
    setOpen(!expanded);
  } } as const;
  const name = (
    <>
      {/* Only the sections have an icon: a second one on every category is hard to scan. */}
      {level === 0 && <NavIcon slug={item.slug!} className="size-4 shrink-0" />}
      <span className="flex-1">{label}</span>
    </>
  );
  return (
    <li>
      {href ? (
        // The 2px between the name and the arrow show that they are two buttons, each with its own hover.
        <div className="flex items-stretch gap-0.5">
          <NextLink
            href={href}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={cn(ROW, "min-w-0 flex-1 rounded-r-none py-2 pr-2", INSET[level], active ? "bg-primary-subtle text-link" : cn("hover:bg-muted", TEXT[level]), active && level === 0 && "font-medium")}
          >
            {name}
          </NextLink>
          <button
            {...toggle}
            aria-label={copy.docs.catalog.show(label)}
            className={cn("inline-flex w-9 shrink-0 cursor-pointer items-center justify-center rounded-r-md transition-colors", active ? "bg-primary-subtle text-link hover:text-fg" : "text-fg-muted hover:bg-muted hover:text-fg")}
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
      {/* A closed group holds no links: the tree has over a thousand, too many to repeat in the HTML of every page. */}
      <Collapse id={id} open={expanded} moves={moves && !forceOpen}>
        <ul className="mt-0.5 flex flex-col gap-0.5">
          {items.map((child) =>
            child.items.length > 0 ? (
              <Group key={child.href} item={child} pathname={pathname} level={level + 1} forceOpen={forceOpen} />
            ) : (
              <ItemLink key={child.href} item={child} pathname={pathname} level={level + 1} />
            ),
          )}
        </ul>
      </Collapse>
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
      <Collapse id={id} open={open} moves={!forceOpen}>
      <ul className="mt-0.5 flex flex-col gap-0.5">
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
      </Collapse>
    </li>
  );
}

/**
 * Figma `Site / Sidebar`: "Find a page" (focus with /), then one collapsible group per docs section, then the Lite
 * ecosystem. Setup, Components and Blocks of the picked platform are one part between two lines, under the platform
 * picker. The section of the current page starts open. Used inline above 1024px and inside the Nav Drawer up to 1024px.
 */
export function DocsSidebar({ className }: { className?: string }) {
  const pathname = usePathname() ?? "/";
  const platform = usePlatform();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const ecosystem = ECOSYSTEM.flatMap((link) => (link.href && (!q || link.label.toLowerCase().includes(q)) ? [{ label: link.label, href: link.href }] : []));
  const search = (groups: NavGroup[]) =>
    q
      ? groups.flatMap((group) => {
          const items = filterItems(group.items, q);
          return items.length > 0 || group.label.toLowerCase().includes(q) ? [{ ...group, items: items.length > 0 ? items : group.items }] : [];
        })
      : groups;
  const { setUp, components, blocks } = NAV_TREE.platforms[platform];
  const [before, own, after] = [BEFORE, [{ ...setUp, slug: "setup" }, components, blocks], AFTER].map(search);
  const empty = before.length + own.length + after.length + ecosystem.length === 0;
  const row = (group: NavGroup) =>
    group.items.length > 0 ? (
      <Group key={group.slug} item={group} pathname={pathname} level={0} forceOpen={q.length > 0} />
    ) : (
      <ItemLink key={group.slug} item={group} pathname={pathname} level={0} />
    );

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
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-3 pb-8">
        {empty ? (
          <p className="px-3 py-2 text-small text-fg-muted">{t.empty}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {before.map(row)}
            {/* What differs by platform is one part of its own, with the picker on top. */}
            {(!q || own.length > 0) && (
              <li className="my-2 border-y border-line py-4 first:mt-0 first:border-t-0 first:pt-0">
                {!q && <PlatformPicker className="mb-2 w-full" />}
                <ul aria-label={copy.docs.platform} className="flex flex-col gap-1">
                  {own.map(row)}
                </ul>
              </li>
            )}
            {after.map(row)}
            {ecosystem.length > 0 ? <EcosystemGroup links={ecosystem} forceOpen={q.length > 0} /> : null}
          </ul>
        )}
      </div>
    </nav>
  );
}
