import { Component, Directive, booleanAttribute, computed, inject, input, model, forwardRef } from "@angular/core";
import { cn } from "@/lib/cn";
import { uid } from "@/lib/reactive";
import { Roving, rovingIndex } from "@/lib/roving";

type TabsStyle = "line" | "pill";

@Directive({ selector: "[liteTabs]", exportAs: "liteTabs", host: { "[attr.data-orientation]": "orientation()" } })
export class Tabs {
  /** The selected tab. Set `value` for the start, `[(value)]` to follow it. */
  readonly value = model<string>("");
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  /** Arrow keys select a tab at once, or only move to it. */
  readonly activationMode = input<"automatic" | "manual">("automatic");
  readonly id = uid();
}

const LIST = {
  // The baseline is an inset shadow, not a border, so the selected tab's 2px underline covers it without overflowing
  // the list (a 1px overflow made a scrolling list show scrollbars on Windows).
  line: "flex w-full items-end gap-0 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-line)]",
  pill: "inline-flex items-center gap-0.5 rounded-md bg-muted p-1",
} as const;

const TRIGGER = {
  line: "h-10 border-b-2 border-transparent px-3 hover:text-fg data-[state=active]:border-fg data-[state=active]:text-fg",
  pill: "h-8 rounded-sm px-3 hover:text-fg data-[state=active]:bg-bg data-[state=active]:text-fg data-[state=active]:shadow-sm",
} as const;

/** The behavior of the row, without its looks. */
@Directive({
  selector: "[liteTabsRow]",
  host: { role: "tablist", "data-lite-roving-group": "", "[attr.aria-orientation]": "root.orientation()" },
})
export class TabsRow extends Roving {
  protected readonly root = inject(Tabs);
  override readonly orientation = this.root.orientation as unknown as Roving["orientation"];
  protected override moved(item: HTMLElement) {
    if (this.root.activationMode() === "automatic") item.click();
  }
}

/**
 * Figma `Web / Tabs`: Line (2px `fg` underline on the selected tab) or Pill (selected tab on `bg` over `muted`).
 * Tabs draw no focus ring or tint: focus moves with the selection, so the selected tab's underline or pill already
 * marks where the keyboard is.
 */
@Directive({
  selector: "[liteTabsList]",
  host: { "data-slot": "tabs-list", "[class]": "classes()" },
  providers: [{ provide: TabsRow, useExisting: forwardRef(() => TabsList) }],
})
export class TabsList extends TabsRow {
  readonly variant = input<TabsStyle>("line");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(LIST[this.variant()], this.userClass()));
}

/** The behavior of a tab, without its looks. */
@Directive({
  selector: "[liteTabsButton]",
  host: {
    type: "button",
    role: "tab",
    "data-lite-roving": "",
    "[id]": "root.id + '-tab-' + value()",
    "[attr.tabindex]": "tabindex()",
    "[attr.aria-selected]": "active()",
    "[attr.aria-controls]": "root.id + '-panel-' + value()",
    "[attr.data-state]": "active() ? 'active' : 'inactive'",
    "[attr.data-disabled]": "disabled() ? '' : null",
    "[attr.disabled]": "disabled() ? '' : null",
    "(click)": "root.value.set(value())",
  },
})
export class TabsButton {
  protected readonly root = inject(Tabs);
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly active = computed(() => this.root.value() === this.value());
  protected readonly tabindex = rovingIndex(
    inject(TabsRow),
    this.active,
    computed(() => Boolean(this.root.value())),
  );
}

@Directive({ selector: "[liteTabsTrigger]", host: { "data-slot": "tabs-trigger", "[class]": "classes()" } })
export class TabsTrigger extends TabsButton {
  private readonly list = inject(TabsList);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-small font-semibold whitespace-nowrap text-fg-muted transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
      TRIGGER[this.list.variant()],
      this.userClass(),
    ),
  );
}

/** The behavior of a panel, without its looks. Its content is in the page only while its tab is selected. */
@Component({
  selector: "[liteTabsPanel]",
  host: {
    role: "tabpanel",
    tabindex: "0",
    "[id]": "root.id + '-panel-' + value()",
    "[attr.aria-labelledby]": "root.id + '-tab-' + value()",
    "[attr.data-state]": "active() ? 'active' : 'inactive'",
    "[attr.hidden]": "active() ? null : ''",
  },
  template: `@if (active()) {
    <ng-content />
  }`,
})
export class TabsPanel {
  protected readonly root = inject(Tabs);
  readonly value = input.required<string>();
  protected readonly active = computed(() => this.root.value() === this.value());
}

@Component({
  selector: "[liteTabsContent]",
  host: { "data-slot": "tabs-content", "[class]": "classes()" },
  template: `@if (active()) {
    <ng-content />
  }`,
})
export class TabsContent extends TabsPanel {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("pt-4", this.userClass()));
}
