import { Component, Directive, booleanAttribute, computed, inject, input, model, forwardRef } from "@angular/core";
import { chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Collapse } from "@/lib/collapse";
import { Icon } from "@/lib/icon";
import { uid } from "@/lib/reactive";

/** The state and behavior, without the looks. Set `[open]` for the start, `[(open)]` to follow it. */
@Directive({
  selector: "[liteCollapsibleRoot]",
  exportAs: "liteCollapsibleRoot",
  host: { "[attr.data-state]": "open() ? 'open' : 'closed'", "[attr.data-disabled]": "disabled() ? '' : null" },
})
export class CollapsibleRoot {
  readonly open = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly contentId = uid();
}

@Directive({
  selector: "[liteCollapsibleButton]",
  host: {
    type: "button",
    "[attr.aria-expanded]": "root.open()",
    "[attr.aria-controls]": "root.contentId",
    "[attr.data-state]": "root.open() ? 'open' : 'closed'",
    "[attr.data-disabled]": "root.disabled() ? '' : null",
    "[attr.disabled]": "root.disabled() ? '' : null",
    "(click)": "root.disabled() ? null : root.open.set(!root.open())",
  },
})
export class CollapsibleButton {
  protected readonly root = inject(CollapsibleRoot);
}

/** The part that opens. Its content is in the page only while it is open. */
@Component({
  selector: "[liteCollapsibleContent]",
  host: { "[attr.data-slot]": "slot", "[id]": "root.contentId" },
  template: `@if (shown()) {
    <ng-content />
  }`,
})
export class CollapsibleContent extends Collapse {
  protected readonly root = inject(CollapsibleRoot);
  protected readonly open = this.root.open;
  protected readonly slot: string | null = "collapsible-content";
}

/** The same without a `data-slot`, for parts of other components. */
@Component({
  selector: "[liteCollapsiblePanel]",
  template: `@if (shown()) {
    <ng-content />
  }`,
})
export class CollapsiblePanel extends CollapsibleContent {
  protected override readonly slot = null;
}

/** Figma `Web / Collapsible`: a text trigger with a chevron, content below with an 8px gap. */
@Directive({
  selector: "[liteCollapsible]",
  host: { "data-slot": "collapsible", "[class]": "classes()" },
  providers: [{ provide: CollapsibleRoot, useExisting: forwardRef(() => Collapsible) }],
})
export class Collapsible extends CollapsibleRoot {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-col gap-2", this.userClass()));
}

@Component({
  selector: "[liteCollapsibleTrigger]",
  imports: [Icon],
  host: { "data-slot": "collapsible-trigger", "[class]": "classes()" },
  template: `
    <ng-content />
    <svg [liteIcon]="chevronIcon" class="size-3.5 shrink-0 text-fg-muted transition-transform group-data-[state=open]:rotate-180"></svg>
  `,
})
export class CollapsibleTrigger extends CollapsibleButton {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("group inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-small font-semibold text-fg", this.userClass()),
  );
  protected readonly chevronIcon = chevronDownStrokeIcon;
}
