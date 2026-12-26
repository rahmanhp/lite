import { Component, Directive, booleanAttribute, computed, inject, input, model } from "@angular/core";
import { chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Collapse } from "@/lib/collapse";
import { Icon } from "@/lib/icon";
import { Roving } from "@/lib/roving";
import { uid } from "@/lib/reactive";

/** Figma `Web / Accordion`: items with a `line` bottom border; 52px trigger, chevron turns up when open. */
@Directive({
  selector: "[liteAccordion]",
  host: { "data-slot": "accordion", "data-lite-roving-group": "", "[attr.data-orientation]": "orientation()" },
})
export class Accordion extends Roving {
  /** One open item, or several. */
  readonly type = input<"single" | "multiple">("single");
  /** The open item, or a list of them with `type="multiple"`. */
  readonly value = model<string | string[]>("");
  /** With one open item: it can be closed again. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  override readonly orientation = input<"horizontal" | "vertical" | undefined>("vertical");

  isOpen(item: string) {
    const value = this.value();
    return Array.isArray(value) ? value.includes(item) : value === item;
  }
  toggle(item: string) {
    const open = this.isOpen(item);
    const value = this.value();
    if (this.type() === "multiple") {
      const list = Array.isArray(value) ? value : value ? [value] : [];
      this.value.set(open ? list.filter((other) => other !== item) : [...list, item]);
    } else if (!open) this.value.set(item);
    else if (this.collapsible()) this.value.set("");
  }
}

@Directive({
  selector: "[liteAccordionItem]",
  host: {
    "data-slot": "accordion-item",
    "[class]": "classes()",
    "[attr.data-state]": "open() ? 'open' : 'closed'",
    "[attr.data-disabled]": "disabled() ? '' : null",
  },
})
export class AccordionItem {
  readonly root = inject(Accordion);
  readonly value = input.required<string>();
  readonly ownDisabled = input(false, { alias: "disabled", transform: booleanAttribute });
  readonly disabled = computed(() => this.root.disabled() || this.ownDisabled());
  readonly open = computed(() => this.root.isOpen(this.value()));
  readonly triggerId = uid();
  readonly contentId = uid();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("border-b border-line", this.userClass()));
}

/** The heading of an item, with its button inside: put it on a `<h3>`, or on the level that fits your page. */
@Component({
  selector: "[liteAccordionTrigger]",
  imports: [Icon],
  host: { "[class]": "'flex'", "[attr.data-state]": "item.open() ? 'open' : 'closed'" },
  template: `
    <button
      type="button"
      data-slot="accordion-trigger"
      data-lite-roving
      [id]="item.triggerId"
      [attr.aria-expanded]="item.open()"
      [attr.aria-controls]="item.contentId"
      [attr.aria-disabled]="item.open() && !item.root.collapsible() && item.root.type() === 'single' ? true : null"
      [attr.data-state]="item.open() ? 'open' : 'closed'"
      [disabled]="item.disabled()"
      (click)="item.root.toggle(item.value())"
      [class]="classes()"
    >
      <ng-content />
      <svg [liteIcon]="chevronIcon" class="size-4 shrink-0 text-fg-muted transition-transform group-data-[state=open]:rotate-180"></svg>
    </button>
  `,
})
export class AccordionTrigger {
  protected readonly item = inject(AccordionItem);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "group flex min-h-13 flex-1 cursor-pointer items-center justify-between gap-2 py-3 text-left text-body font-medium text-fg",
      this.userClass(),
    ),
  );
  protected readonly chevronIcon = chevronDownStrokeIcon;
}

@Component({
  selector: "[liteAccordionContent]",
  host: {
    role: "region",
    "data-slot": "accordion-content",
    "[id]": "item.contentId",
    "[attr.aria-labelledby]": "item.triggerId",
    "[class]": "'text-small text-fg-muted'",
  },
  template: `@if (shown()) {
    <div [class]="classes()"><ng-content /></div>
  }`,
})
export class AccordionContent extends Collapse {
  protected override readonly kind = "accordion";
  protected readonly item = inject(AccordionItem);
  protected readonly open = this.item.open;
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("pb-4", this.userClass()));
}
