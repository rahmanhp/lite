"use client";

import { ChevronDownStrokeIcon } from "@liteds/icons-react";
import { type ComponentProps, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

export type PageNavItem = { id: string; label: string };

/** A section counts as current once its top passes this line (sticky header plus a little room). */
const ACTIVE_LINE = 120;

/** How far the page must scroll (px) before an open floating list closes. */
const SCROLL_SLOP = 16;

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}

function currentId(ids: readonly string[]) {
  const root = document.documentElement;
  // At the very bottom the last sections may never reach the line, so the last one is current.
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) return ids[ids.length - 1];
  let id = ids[0];
  for (const each of ids) {
    const el = document.getElementById(each);
    if (el && el.getBoundingClientRect().top <= ACTIVE_LINE) id = each;
  }
  return id;
}

/** Scroll-spy: the id of the section the reader is in (the last one whose top passed the active line). */
export function useActiveSection(ids: readonly string[]) {
  return useSyncExternalStore(
    subscribe,
    () => currentId(ids),
    () => ids[0],
  );
}

export type PageNavProps = {
  items: PageNavItem[];
  /** Visible title and accessible name, e.g. "On this page". */
  label: string;
  /** Classes for the inline list (wide screens). */
  className?: string;
  /** Classes for the floating card (up to 1024px), e.g. to place it somewhere other than the bottom of the viewport. */
  barClassName?: string;
};

/**
 * Figma `Site / Page Nav`. "On this page" with the current section marked (scroll-spy). Wider than 1024px: an inline
 * list with a left rule. Up to 1024px: a card floating at the bottom of the viewport that shows the current section
 * and opens its list upward.
 */
export function PageNav({ items, label, className, barClassName }: PageNavProps) {
  const active = useActiveSection(items.map((item) => item.id));
  return (
    <>
      <nav data-slot="page-nav" aria-label={label} className={cn("hidden w-50 flex-col gap-3 wide:flex", className)}>
        <p className="text-caption font-semibold text-fg">{label}</p>
        <ul className="border-l border-line">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={item.id === active ? "location" : undefined}
                className="-ml-px block rounded-r-sm border-l border-transparent py-1 pl-3 text-small text-fg-muted transition-colors hover:text-fg aria-[current=location]:border-fg aria-[current=location]:font-medium aria-[current=location]:text-fg"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <PageNavBar items={items} label={label} active={active} className={barClassName} />
    </>
  );
}

// The list grows upward out of the bar (height only) and shrinks back into it. Visibility flips at the end of the
// close, so the closed list is never focusable or read out.
const OPEN = "height var(--duration-slow) var(--ease-in-out), visibility 0s";
const CLOSE = "height var(--duration-slow) var(--ease-in-out), visibility 0s linear var(--duration-slow)";

type PageNavBarProps = Omit<ComponentProps<"div">, "children"> & {
  items: PageNavItem[];
  label: string;
  active: string;
};

/** The floating card: closes on page scroll, Escape (focus goes back to the button), a tap outside or a pick. */
export function PageNavBar({ items, label, active, className, ...props }: PageNavBarProps) {
  const [open, setOpen] = useState(false);
  // Height of the open list, measured when it opens (the list stays laid out inside the closed, zero-height panel).
  const [height, setHeight] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLElement>(null);
  const listId = useId();
  const activeLabel = items.find((item) => item.id === active)?.label ?? items[0]?.label;

  const toggle = () => {
    if (!open && list.current) setHeight(list.current.offsetHeight);
    setOpen(!open);
  };

  useEffect(() => {
    if (!open) return;
    // Opening never scrolls the page, so a real page scroll means the reader moved on. Small shifts (scroll anchoring,
    // a mobile address bar) do not count.
    const start = window.scrollY;
    const close = () => {
      if (Math.abs(window.scrollY - start) > SCROLL_SLOP) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("scroll", close, { passive: true });
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("scroll", close);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={root}
      data-slot="page-nav-bar"
      data-state={open ? "open" : "closed"}
      className={cn(
        "fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-120 overflow-hidden rounded-xl border border-line bg-surface text-fg shadow-md wide:hidden",
        className,
      )}
      {...props}
    >
      <div
        inert={!open}
        style={{ height: open ? height : 0, transition: open ? OPEN : CLOSE }}
        className={cn("overflow-hidden", open ? "visible" : "invisible")}
      >
        <nav
          ref={list}
          id={listId}
          aria-label={label}
          className="max-h-[min(60dvh,27.5rem)] overflow-y-auto overscroll-contain border-b border-line p-2"
        >
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={item.id === active ? "location" : undefined}
                  onClick={() => setOpen(false)}
                  className="group flex h-10 items-center gap-3 rounded-lg px-3 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=location]:bg-muted aria-[current=location]:font-medium aria-[current=location]:text-fg"
                >
                  <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-transparent group-aria-[current=location]:bg-fg" />
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={listId}
        className="flex h-12 w-full items-center gap-3 rounded-xl px-4 text-left"
      >
        <span className="shrink-0 text-caption font-medium text-fg-muted">{label}</span>
        <span className="min-w-0 flex-1 truncate text-small font-medium">{activeLabel}</span>
        <ChevronDownStrokeIcon
          aria-hidden
          className={cn(
            "size-4 shrink-0 text-fg-muted transition-transform duration-slow ease-in-out",
            open && "rotate-180",
          )}
        />
      </button>
    </div>
  );
}
