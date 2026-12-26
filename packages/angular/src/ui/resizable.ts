import { booleanAttribute, Component, computed, contentChildren, Directive, forwardRef, inject, input, linkedSignal } from "@angular/core";
import { cn } from "@/lib/cn";
import { hostElement, uid } from "@/lib/reactive";

const percent = (value: unknown) => (value === undefined || value === null || value === "" ? undefined : parseFloat(String(value)));

/** Figma `Web / Resizable`: panels split by a 1px `line` handle with a small grip. */
@Directive({
  selector: "[liteResizablePanelGroup]",
  host: {
    "data-slot": "resizable-panel-group",
    style: "height: 100%; width: 100%; overflow: hidden; display: flex; flex-wrap: nowrap",
    "[style.flex-direction]": "orientation() === 'horizontal' ? 'row' : 'column'",
    "[style.touch-action]": "orientation() === 'horizontal' ? 'pan-y' : 'pan-x'",
    "[class]": "classes()",
  },
})
export class ResizablePanelGroup {
  /** `horizontal` puts the panels side by side. */
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly element = hostElement();
  readonly panels = contentChildren(forwardRef(() => ResizablePanel));
  readonly handles = contentChildren(forwardRef(() => ResizableHandle));
  /** The share of each panel, in percent. Panels without a `defaultSize` divide what is left. */
  readonly sizes = linkedSignal(() => {
    const given = this.panels().map((panel) => panel.defaultSize());
    const left = 100 - given.reduce<number>((sum, size) => sum + (size ?? 0), 0);
    const open = given.filter((size) => size === undefined).length;
    return given.map((size) => size ?? left / open);
  });

  /** The smallest and the largest size that the panel before a handle can have. */
  limits(at: number) {
    const [before, after] = [this.panels()[at], this.panels()[at + 1]];
    const both = this.sizes()[at] + this.sizes()[at + 1];
    return {
      min: Math.max(before?.minSize() ?? 0, both - (after?.maxSize() ?? 100)),
      max: Math.min(before?.maxSize() ?? 100, both - (after?.minSize() ?? 0)),
    };
  }
  resize(at: number, size: number) {
    const { min, max } = this.limits(at);
    this.sizes.update((sizes) => {
      const next = Math.max(min, Math.min(max, size));
      return sizes.map((old, i) => (i === at ? next : i === at + 1 ? old + sizes[at] - next : old));
    });
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("size-full", this.userClass()));
}

/** Sizes (`defaultSize`, `minSize`, `maxSize`) are percentages of the group. */
@Component({
  selector: "[liteResizablePanel]",
  host: {
    "data-slot": "resizable-panel",
    "[attr.id]": "id",
    style: "min-width: 0; min-height: 0; display: flex; flex-basis: 0; flex-shrink: 1; overflow: visible",
    "[style.flex-grow]": "size()",
  },
  template: `<div style="max-height: 100%; max-width: 100%; flex-grow: 1; overflow: auto"><ng-content /></div>`,
})
export class ResizablePanel {
  private readonly group = inject(ResizablePanelGroup);
  readonly id = uid();
  readonly defaultSize = input(undefined, { transform: percent });
  readonly minSize = input(undefined, { transform: percent });
  readonly maxSize = input(undefined, { transform: percent });
  protected readonly size = computed(() => this.group.sizes()[this.group.panels().indexOf(this)] ?? this.defaultSize() ?? 1);
}

/** The line between two panels: drag it, or move it with the arrow keys. Give it an `aria-label`. */
@Component({
  selector: "[liteResizableHandle]",
  host: {
    "data-slot": "resizable-handle",
    role: "separator",
    tabindex: "0",
    // The line itself goes across the direction of the panels.
    "[attr.aria-orientation]": "group.orientation() === 'horizontal' ? 'vertical' : 'horizontal'",
    "[attr.aria-controls]": "group.panels()[at()]?.id",
    "[attr.aria-valuenow]": "Math.round(group.sizes()[at()] ?? 0)",
    "[attr.aria-valuemin]": "Math.round(group.limits(at()).min)",
    "[attr.aria-valuemax]": "Math.round(group.limits(at()).max)",
    style: "flex-basis: auto; flex-grow: 0; flex-shrink: 0; touch-action: none",
    "[style.cursor]": "group.orientation() === 'horizontal' ? 'ew-resize' : 'ns-resize'",
    "(pointerdown)": "onPointerDown($event)",
    "(pointermove)": "onPointerMove($event)",
    "(pointerup)": "held = null",
    "(pointercancel)": "held = null",
    "(keydown)": "onKeyDown($event)",
    "[class]": "classes()",
  },
  template: `
    <!-- A line of 1px is hard to grab: this makes it 11px wide for the pointer. -->
    <span aria-hidden="true" style="position: absolute" [style.inset]="group.orientation() === 'horizontal' ? '0 -5px' : '-5px 0'"></span>
    @if (withHandle()) {
      <span
        aria-hidden="true"
        class="z-10 block h-5 w-3 shrink-0 rounded-sm border border-line bg-surface in-aria-[orientation=horizontal]:h-3 in-aria-[orientation=horizontal]:w-5"
      ></span>
    }
  `,
})
export class ResizableHandle {
  protected readonly group = inject(ResizablePanelGroup);
  private readonly element = hostElement();
  /** Show the grip in the middle of the handle. */
  readonly withHandle = input(true, { transform: booleanAttribute });
  protected readonly at = computed(() => this.group.handles().indexOf(this));
  protected held: { at: number; size: number } | null = null;
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "relative flex items-center justify-center bg-line focus-visible:-outline-offset-1 aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=vertical]:w-px",
      this.userClass(),
    ),
  );
  protected readonly Math = Math;

  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    this.element.focus({ preventScroll: true });
    this.element.setPointerCapture(event.pointerId);
    this.held = { at: this.group.orientation() === "horizontal" ? event.clientX : event.clientY, size: this.group.sizes()[this.at()] };
  }
  protected onPointerMove(event: PointerEvent) {
    if (!this.held) return;
    const flat = this.group.orientation() === "horizontal";
    const { clientWidth, clientHeight } = this.group.element;
    const moved = ((flat ? event.clientX : event.clientY) - this.held.at) / (flat ? clientWidth : clientHeight);
    this.group.resize(this.at(), this.held.size + moved * 100);
  }
  protected onKeyDown(event: KeyboardEvent) {
    const [less, more] = this.group.orientation() === "horizontal" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const size = this.group.sizes()[this.at()];
    const next = { [less]: size - 5, [more]: size + 5, Home: 0, End: 100 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.group.resize(this.at(), next);
  }
}
