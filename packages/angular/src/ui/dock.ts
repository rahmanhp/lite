import { NgTemplateOutlet } from "@angular/common";
import { booleanAttribute, Component, computed, Directive, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";

/** How far from the mouse, in item widths, the items still grow. */
const REACH = 2.5;

/**
 * A row of big icons at the bottom of an app. The icon under the mouse grows, and its neighbors a little less. It stays
 * still on touch screens and with reduced motion.
 */
@Component({
  selector: "[liteDock]",
  host: {
    "data-slot": "dock",
    "[class]": "classes()",
    "(pointerenter)": "onNavPointerenter($event)",
    "(pointermove)": "onNavPointermove($event)",
    "(pointerleave)": "rest()",
  },
  template: `
    <ul class="flex h-11 items-end gap-1">
      <ng-content />
    </ul>
  `,
})
export class Dock {
  /** How much the item under the mouse grows: 1 turns it off. */
  readonly magnify = input(1.4, { transform: numberAttribute });
  // The centers of the items at rest: measured once, because the items move while they grow.
  private centers: { item: HTMLElement; x: number; width: number }[] = [];
  protected rest() {
    this.centers.forEach(({ item }) => item.style.removeProperty("--dock-scale"));
    this.centers = [];
  }
  protected onNavPointerenter(event: PointerEvent) {
    if (this.magnify() <= 1 || event.pointerType !== "mouse" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    this.centers = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>("[data-slot=dock-item]")].map((item) => {
      const box = item.getBoundingClientRect();
      return { item, x: box.left + box.width / 2, width: box.width };
    });
  }
  protected onNavPointermove(event: PointerEvent) {
    for (const { item, x, width } of this.centers) {
      const far = Math.min(1, Math.abs(event.clientX - x) / (width * REACH));
      item.style.setProperty("--dock-scale", String(1 + (this.magnify() - 1) * Math.cos((far * Math.PI) / 2) ** 2));
    }
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-fit max-w-full rounded-xl border border-line bg-bg p-2 shadow-md", this.userClass()));
}

/** One icon of the dock, on an `<li>`; the button or link is inside. Its label shows above it on hover and focus. */
@Component({
  selector: "li[liteDockItem]",
  imports: [NgTemplateOutlet, Render],
  host: { "[attr.href]": "null" },
  template: `
    <ng-template #icon><ng-content /></ng-template>
    @if (href(); as href) {
      <a [href]="href" data-slot="dock-item" [attr.aria-label]="label()" [attr.aria-current]="active() ? 'page' : null" [class]="classes()">
        <ng-container [ngTemplateOutlet]="icon" />
      </a>
    } @else {
      <button
        type="button"
        data-slot="dock-item"
        [attr.aria-label]="label()"
        [attr.aria-current]="active() ? 'page' : null"
        [class]="classes()"
      >
        <ng-container [ngTemplateOutlet]="icon" />
      </button>
    }
    @if (active()) {
      <span aria-hidden="true" class="absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-link"></span>
    }
    @if (badge() !== undefined) {
      <span
        class="pointer-events-none absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg"
      >
        <ng-container *liteRender="badge(); let text">{{ text }}</ng-container>
      </span>
    }
    <span
      aria-hidden="true"
      class="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-3 -translate-x-1/2 translate-y-1 rounded-md bg-fg px-2 py-1 text-caption font-medium whitespace-nowrap text-bg opacity-0 transition-[opacity,translate] duration-(--duration-fast) peer-hover:visible peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:translate-y-0 peer-focus-visible:opacity-100"
      >{{ label() }}</span
    >
  `,
})
export class DockItem {
  readonly label = input.required<string>();
  /** The page or app that is open now. */
  readonly active = input(false, { transform: booleanAttribute });
  /** A count on the corner of the icon. */
  readonly badge = input<Content>();
  /** Makes it a link instead of a button. */
  readonly href = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "peer flex size-[calc(2.75rem*var(--dock-scale,1))] cursor-pointer items-center justify-center rounded-lg text-fg transition-[width,height,background-color] duration-(--duration-fast) ease-out hover:bg-muted [&_svg]:size-1/2",
      this.active() && "bg-muted text-link",
      this.userClass(),
    ),
  );

  constructor() {
    passClass("relative flex");
  }
}

/** A thin line between two groups of items. */
@Directive({ selector: "[liteDockSeparator]", host: { "aria-hidden": "true", "[class]": "classes()" } })
export class DockSeparator {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("mx-1 h-8 w-px shrink-0 self-center bg-line", this.userClass()));
}
