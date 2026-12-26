import { afterRenderEffect, Component, computed, Directive, ElementRef, input, output, signal, viewChild } from "@angular/core";
import { cn } from "@/lib/cn";
import { elementOf, hostElement } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/lib/toolbar";

const LABELS = { toolbar: "Text tools" };

/** Room for the bar above the selection, in pixels. */
const BAR = 48;

/**
 * Tools that come up over the text people select in `children`. The bar stays inside the text's own width and goes under
 * the selection when there is no room above. Alt + F10 moves to it from the keyboard, Escape puts it away.
 */
@Component({
  selector: "[liteFloatingToolbar]",
  imports: [Render, Toolbar],
  host: { "data-slot": "floating-toolbar", "[class]": "classes()", "(keydown)": "onDivKeydown($event)" },
  template: `
    @let place = this.place();
    <div #contentRef>
      <ng-content />
    </div>
    <!-- Pressing a button must not take the selection away from the text. -->
    @if (place) {
      <div
        liteToolbar
        #barRef
        [aria-label]="l().toolbar"
        (mousedown)="$event.preventDefault()"
        [style]="{ left: place.x + 'px', top: place.y + 'px' }"
        [class]="cn('absolute z-20 w-max max-w-full -translate-x-1/2', place.below ? 'mt-2' : '-mt-2 -translate-y-full')"
      >
        <div class="flex animate-pop-in items-center gap-0.5 overflow-x-auto rounded-lg border border-line bg-bg p-1 text-fg shadow-md">
          <ng-container *liteRender="toolbar(); let text">{{ text }}</ng-container>
        </div>
      </div>
    }
  `,
})
export class FloatingToolbar {
  /** The buttons: FloatingToolbarButton and FloatingToolbarSeparator. */
  readonly toolbar = input<Content>();
  readonly labels = input<Partial<typeof LABELS>>();
  /** The selected text, and "" when nothing is selected. */
  readonly selectionChange = output<string>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly root = hostElement<HTMLDivElement>();
  private readonly contentRef = viewChild<unknown, ElementRef<HTMLDivElement>>("contentRef", { read: ElementRef });
  protected readonly content = elementOf(this.contentRef);
  private readonly barRef = viewChild<unknown, ElementRef<HTMLElement>>("barRef", { read: ElementRef });
  protected readonly bar = elementOf(this.barRef);
  protected readonly place = signal<{ x: number; y: number; below: boolean } | null>(null);
  protected onDivKeydown(event: KeyboardEvent) {
    if (!this.place()) return;
    if (event.key === "Escape") this.place.set(null);
    if (event.altKey && event.key === "F10") {
      event.preventDefault();
      this.bar()?.querySelector("button")?.focus();
    }
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative", this.userClass()));
  protected readonly cn = cn;
  constructor() {
    afterRenderEffect((onCleanup) => {
      let last = "";
      const update = () => {
        const selection = document.getSelection();
        const text = selection?.toString() ?? "";
        const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
        const inside = Boolean(range && text.trim() && this.content()?.contains(range.commonAncestorContainer));
        if (inside !== (last !== "") || (inside && text !== last)) this.selectionChange.emit(inside ? text : "");
        last = inside ? text : "";
        if (!inside || !range || !this.root) return this.place.set(null);
        const box = range.getBoundingClientRect();
        const home = this.root.getBoundingClientRect();
        const below = box.top < BAR + 8;
        this.place.set({ x: box.left + box.width / 2 - home.left, y: (below ? box.bottom : box.top) - home.top, below });
      };
      document.addEventListener("selectionchange", update);
      window.addEventListener("resize", update);
      onCleanup(() => {
        document.removeEventListener("selectionchange", update);
        window.removeEventListener("resize", update);
      });
    });
    // Keeps the bar between the two edges of the text.
    afterRenderEffect(() => {
      const place = this.place();
      const element = this.bar();
      if (!place || !element || !this.root) return;
      const half = element.offsetWidth / 2;
      const width = this.root.offsetWidth;
      element.style.left = `${Math.max(half, Math.min(width - half, place.x))}px`;
    });
  }
}

/** A tool: an icon with an `aria-label`, or an icon with a short text. */
@Directive({
  selector: "[liteFloatingToolbarButton]",
  hostDirectives: [ToolbarButton],
  host: { "data-slot": "floating-toolbar-button", "[attr.aria-pressed]": "pressed()", "[class]": "classes()" },
})
export class FloatingToolbarButton {
  /** For a tool that is on or off, such as Bold. */
  readonly pressed = input<boolean>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-small font-medium whitespace-nowrap transition-colors hover:bg-muted focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-primary-subtle aria-pressed:text-link [&_svg]:size-4 [&_svg]:shrink-0",
      this.userClass(),
    ),
  );
}

@Directive({
  selector: "[liteFloatingToolbarSeparator]",
  hostDirectives: [ToolbarSeparator],
  host: { "aria-orientation": "vertical", "[class]": "classes()" },
})
export class FloatingToolbarSeparator {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("mx-1 h-5 w-px shrink-0 bg-line", this.userClass()));
}
