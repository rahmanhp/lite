import { afterRenderEffect, Component, computed, ElementRef, input, signal, viewChild } from "@angular/core";
import { chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, external, hostElement, uid, passClass } from "@/lib/reactive";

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
export function useActiveSection(ids: () => readonly string[]) {
  // The inputs of a component have no value yet when its fields are made, so the first id is read later.
  const current = external(subscribe, () => currentId(ids()), undefined as string | undefined);
  return computed(() => current() ?? ids()[0]);
}

// The list grows upward out of the bar (height only) and shrinks back into it. Visibility flips at the end of the
// close, so the closed list is never focusable or read out.
const OPEN = "height var(--duration-slow) var(--ease-in-out), visibility 0s";

const CLOSE = "height var(--duration-slow) var(--ease-in-out), visibility 0s linear var(--duration-slow)";

/** The floating card: closes on page scroll, Escape (focus goes back to the button), a tap outside or a pick. */
@Component({
  selector: "[litePageNavBar]",
  imports: [Icon],
  host: { "data-slot": "page-nav-bar", "[attr.data-state]": "open() ? 'open' : 'closed'", "[class]": "classes()" },
  template: `
    <div
      [attr.inert]="!open() ? '' : null"
      [style]="{ height: (open() ? height() : 0) + 'px', transition: open() ? OPEN : CLOSE }"
      [class]="cn('overflow-hidden', open() ? 'visible' : 'invisible')"
    >
      <nav
        #listRef
        [attr.id]="listId"
        [attr.aria-label]="label()"
        class="max-h-[min(60dvh,27.5rem)] overflow-y-auto overscroll-contain border-b border-line p-2"
      >
        <ul>
          @for (item of items(); track item.id) {
            <li>
              <a
                [attr.href]="'#' + item.id"
                [attr.aria-current]="item.id === active() ? 'location' : undefined"
                (click)="open.set(false)"
                class="group flex h-10 items-center gap-3 rounded-lg px-3 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=location]:bg-muted aria-[current=location]:font-medium aria-[current=location]:text-fg"
              >
                <span aria-hidden class="size-1.5 shrink-0 rounded-full bg-transparent group-aria-[current=location]:bg-fg"></span>&ngsp;{{
                  item.label
                }}</a
              >
            </li>
          }
        </ul>
      </nav>
    </div>
    <button
      #buttonRef
      type="button"
      (click)="toggle()"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="listId"
      class="flex h-12 w-full items-center gap-3 rounded-xl px-4 text-left"
    >
      <span class="shrink-0 text-caption font-medium text-fg-muted">{{ label() }}</span>
      <span class="min-w-0 flex-1 truncate text-small font-medium">{{ activeLabel() }}</span>
      <svg
        [liteIcon]="chevronDownStrokeIcon"
        [class]="cn('size-4 shrink-0 text-fg-muted transition-transform duration-slow ease-in-out', open() && 'rotate-180')"
      ></svg>
    </button>
  `,
})
export class PageNavBar {
  readonly items = input.required<PageNavItem[]>();
  readonly label = input.required<string>();
  readonly active = input.required<string>();
  protected readonly open = signal(false);
  // Height of the open list, measured when it opens (the list stays laid out inside the closed, zero-height panel).
  protected readonly height = signal(0);
  private readonly root = hostElement<HTMLDivElement>();
  private readonly buttonRef = viewChild<unknown, ElementRef<HTMLButtonElement>>("buttonRef", { read: ElementRef });
  protected readonly button = elementOf(this.buttonRef);
  private readonly listRef = viewChild<unknown, ElementRef<HTMLElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  protected readonly listId = uid();
  protected readonly activeLabel = computed(() => this.items().find((item) => item.id === this.active())?.label ?? this.items()[0]?.label);
  protected toggle() {
    const list = this.list();
    if (!this.open() && list) this.height.set(list.offsetHeight);
    this.open.set(!this.open());
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-120 overflow-hidden rounded-xl border border-line bg-surface text-fg shadow-md wide:hidden",
      this.userClass(),
    ),
  );
  protected readonly OPEN = OPEN;
  protected readonly CLOSE = CLOSE;
  protected readonly cn = cn;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  constructor() {
    passClass();
    afterRenderEffect((onCleanup) => {
      if (!this.open()) return;
      // Opening never scrolls the page, so a real page scroll means the reader moved on. Small shifts (scroll anchoring,
      // a mobile address bar) do not count.
      const start = window.scrollY;
      const close = () => {
        if (Math.abs(window.scrollY - start) > SCROLL_SLOP) this.open.set(false);
      };
      const onKey = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        this.open.set(false);
        this.button()?.focus();
      };
      const onPointer = (event: PointerEvent) => {
        if (!this.root?.contains(event.target as Node)) this.open.set(false);
      };
      window.addEventListener("scroll", close, { passive: true });
      document.addEventListener("keydown", onKey);
      document.addEventListener("pointerdown", onPointer);
      onCleanup(() => {
        window.removeEventListener("scroll", close);
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("pointerdown", onPointer);
      });
    });
  }
}

/**
 * Figma `Site / Page Nav`. "On this page" with the current section marked (scroll-spy). Wider than 1024px: an inline
 * list with a left rule. Up to 1024px: a card floating at the bottom of the viewport that shows the current section
 * and opens its list upward.
 */
@Component({
  selector: "[litePageNav]",
  imports: [PageNavBar],
  template: `
    <nav data-slot="page-nav" [attr.aria-label]="label()" [class]="cn('hidden w-50 flex-col gap-3 wide:flex', userClass())">
      <p class="text-caption font-semibold text-fg">{{ label() }}</p>
      <ul class="border-l border-line">
        @for (item of items(); track item.id) {
          <li>
            <a
              [attr.href]="'#' + item.id"
              [attr.aria-current]="item.id === active() ? 'location' : undefined"
              class="-ml-px block rounded-r-sm border-l border-transparent py-1 pl-3 text-small text-fg-muted transition-colors hover:text-fg aria-[current=location]:border-fg aria-[current=location]:font-medium aria-[current=location]:text-fg"
              >{{ item.label }}</a
            >
          </li>
        }
      </ul>
    </nav>
    <div litePageNavBar [items]="items()" [label]="label()" [active]="active()" [class]="barClassName() ?? ''"></div>
  `,
})
export class PageNav {
  readonly items = input.required<PageNavItem[]>();
  /** Visible title and accessible name, e.g. "On this page". */
  readonly label = input.required<string>();
  /** Classes for the floating card (up to 1024px), e.g. to place it somewhere other than the bottom of the viewport. */
  readonly barClassName = input<string>();
  protected readonly active = useActiveSection(() => this.items().map((item) => item.id));
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
}
