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

const t = copy.site.findPage;

/** The rest of the Lite ecosystem, last in the sidebar (each opens in a new tab). */
const ECOSYSTEM = [
  { label: copy.home.ecosystem.icons.title, href: SITE.ecosystem.liteIcons },
  { label: copy.home.ecosystem.logos.title, href: SITE.ecosystem.liteLogos },
  { label: copy.home.ecosystem.fonts.title, href: SITE.ecosystem.liteFonts },
];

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

/** Figma `Site / Sidebar Item`: 36px, Level 1 inset 20px; Active is `primary-subtle` with `link` text. */
function ItemLink({ item, pathname, level }: { item: NavItem; pathname: string; level: number }) {
  const active = item.href === pathname;
  return (
    <NextLink
      href={item.href!}
      prefetch={false}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-9 items-center rounded-md py-2 pr-3 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:bg-primary-subtle aria-[current=page]:text-link",
        level === 0 ? "pl-3" : level === 1 ? "pl-5" : "pl-9",
      )}
    >
      {item.label}
    </NextLink>
  );
}

/** Figma `Site / Sidebar Group`: a 36px toggle with a chevron (down when open), then its items. */
function Group({
  label,
  items,
  pathname,
  level,
  forceOpen,
}: {
  label: string;
  items: NavItem[];
  pathname: string;
  level: number;
  forceOpen: boolean;
}) {
  const id = useId();
  const holdsCurrent = items.some((item) => contains(item, pathname));
  const [open, setOpen] = useState(holdsCurrent);
  // A new page in another section opens that section (the sidebar stays mounted between docs pages).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (holdsCurrent) setOpen(true);
  }
  const expanded = forceOpen || open;
  const Chevron = expanded ? ChevronDownStrokeIcon : ChevronRightStrokeIcon;
  return (
    <li>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setOpen(!expanded)}
        className={cn(
          "flex min-h-9 w-full items-center gap-2 rounded-md py-2 pr-3 text-left text-small transition-colors hover:bg-muted",
          level === 0 ? "pl-3 font-medium text-fg" : "pl-5 text-fg-muted hover:text-fg",
        )}
      >
        <span className="flex-1">{label}</span>
        <Chevron aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </button>
      <ul id={id} hidden={!expanded} className="mt-0.5 flex flex-col gap-0.5">
        {/* A closed group holds no links: the tree has over a thousand, too many to repeat in the HTML of every page. */}
        {expanded && items.map((item) => <Item key={item.label} item={item} pathname={pathname} level={level + 1} forceOpen={forceOpen} />)}
      </ul>
    </li>
  );
}

function Item({ item, pathname, level, forceOpen }: { item: NavItem; pathname: string; level: number; forceOpen: boolean }) {
  if (item.items.length === 0) {
    return (
      <li>
        <ItemLink item={item} pathname={pathname} level={level} />
      </li>
    );
  }
  return <Group label={item.label} items={item.items} pathname={pathname} level={level} forceOpen={forceOpen} />;
}

/** The ecosystem group: the same toggle as a docs section, with links that leave the site. */
function EcosystemGroup({ links }: { links: { label: string; href: string }[] }) {
  const id = useId();
  const [open, setOpen] = useState(true);
  const Chevron = open ? ChevronDownStrokeIcon : ChevronRightStrokeIcon;
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex min-h-9 w-full items-center gap-2 rounded-md py-2 pr-3 pl-3 text-left text-small font-medium text-fg transition-colors hover:bg-muted"
      >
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
              className="flex min-h-9 items-center rounded-md py-2 pr-3 pl-5 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg"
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
 * Figma `Site / Sidebar`: "Find a page" (focus with /), then one collapsible group per docs section, then the Lite
 * ecosystem. The section of the current page starts open. Used inline above 1024px and inside the Nav Drawer up to 1024px.
 */
export function DocsSidebar({ groups = NAV_TREE, className }: { groups?: NavGroup[]; className?: string }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const ecosystem = ECOSYSTEM.flatMap((link) => (link.href && (!q || link.label.toLowerCase().includes(q)) ? [{ label: link.label, href: link.href }] : []));
  const shown = q ? groups.map((group) => ({ ...group, items: filterItems(group.items, q) })).filter((group) => group.items.length > 0) : groups;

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
      <div className="relative mx-5 mt-6 mb-3 shrink-0">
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
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8">
        {shown.length === 0 && ecosystem.length === 0 ? (
          <p className="px-3 py-2 text-small text-fg-muted">{t.empty}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {shown.map((group) => (
              <Group key={group.slug} label={group.label} items={group.items} pathname={pathname} level={0} forceOpen={q.length > 0} />
            ))}
            {ecosystem.length > 0 ? <EcosystemGroup links={ecosystem} /> : null}
          </ul>
        )}
      </div>
    </nav>
  );
}
