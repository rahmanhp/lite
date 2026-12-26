import { booleanAttribute, computed, Directive, input } from "@angular/core";
import { cn } from "@/lib/cn";

/** Figma `Web / Sidebar`: `surface` panel with a `line` right border, 240px (Expanded) or 64px (Collapsed). */
@Directive({
  selector: "[liteSidebar]",
  host: { "data-slot": "sidebar", "[attr.data-collapsed]": "collapsed() || undefined", "[class]": "classes()" },
})
export class Sidebar {
  /** Collapsed shows icons only (64px); labels stay for screen readers. */
  readonly collapsed = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "group/sidebar flex h-full shrink-0 flex-col gap-0.5 border-r border-line bg-surface p-3 transition-[width]",
      this.collapsed() ? "w-16" : "w-60",
      this.userClass(),
    ),
  );
}

/** A 36px row with an 18px icon and a label; the current page is `muted` with `fg` text. */
@Directive({
  selector: "[liteSidebarItem]",
  host: { "data-slot": "sidebar-item", "[attr.aria-current]": "active() ? 'page' : undefined", "[class]": "classes()" },
})
export class SidebarItem {
  readonly active = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:bg-muted aria-[current=page]:text-fg group-data-[collapsed]/sidebar:justify-center group-data-[collapsed]/sidebar:px-0 [&_svg]:size-4.5 [&_svg]:shrink-0",
      this.userClass(),
    ),
  );
}

/** Wraps an item's text so it hides visually (not from screen readers) when the sidebar is collapsed. */
@Directive({ selector: "[liteSidebarLabel]", host: { "data-slot": "sidebar-label", "[class]": "classes()" } })
export class SidebarLabel {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("truncate group-data-[collapsed]/sidebar:sr-only", this.userClass()));
}
