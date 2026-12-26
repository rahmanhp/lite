import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input } from "@angular/core";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";
import { type Content, useFilled, Render } from "@/lib/render";

const COLUMNS = { 1: "", 2: "@sm:col-span-2", 3: "@sm:col-span-2 @md:col-span-3" };

const ROWS = { 1: "", 2: "@sm:row-span-2" };

/** One card: a picture or a small demo as its children, with the title and a line of text under it. */
@Component({
  selector: "[liteBentoCard]",
  imports: [NgTemplateOutlet, Render],
  host: { "[attr.title]": "null", "[attr.href]": "null", "data-slot": "bento-card", "[class]": "classes()" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (filled(children)) {
      <div class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <ng-container [ngTemplateOutlet]="children" />
      </div>
    }
    <div [class]="cn('flex flex-col gap-1 p-5', filled(children) ? '' : 'mt-auto')">
      @if (icon()) {
        <span class="mb-2 text-link [&_svg]:size-6">
          <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
        </span>
      }
      <h3 class="text-h6">
        @if (href()) {
          <a [attr.href]="href()" class="outline-none after:absolute after:inset-0">
            <ng-container *liteRender="title(); let text">{{ text }}</ng-container>
          </a>
        } @else {
          <ng-container *liteRender="title(); let text">{{ text }}</ng-container>
        }
      </h3>
      @if (description()) {
        <p class="text-small text-fg-muted">
          <ng-container *liteRender="description(); let text">{{ text }}</ng-container>
        </p>
      }
    </div>
  `,
})
export class BentoCard {
  readonly title = input<Content>();
  readonly description = input<Content>();
  readonly icon = input<Content>();
  /** How many columns and rows the card takes, when there is space for them. */
  readonly columns = input<1 | 2 | 3>(1);
  readonly rows = input<1 | 2>(1);
  /** Makes the whole card a link. */
  readonly href = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "group/bento relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left text-fg transition-shadow",
      this.href() &&
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring hover:shadow-md",
      COLUMNS[this.columns()],
      ROWS[this.rows()],
      this.userClass(),
    ),
  );
  protected readonly filled = useFilled();
  protected readonly cn = cn;
}

/** Cards of different sizes that fit together. One column on a phone, then two, then three, by the space it gets. */
@Component({
  selector: "[liteBentoGrid]",
  imports: [Attrs],
  template: `
    <div
      data-slot="bento-grid"
      [class]="cn('grid auto-rows-[minmax(14rem,auto)] grid-flow-row-dense grid-cols-1 gap-4 @sm:grid-cols-2 @md:grid-cols-3', userClass())"
      [liteAttrs]="this"
    >
      <ng-content />
    </div>
  `,
})
export class BentoGrid extends InnerAttrs {
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  constructor() {
    super();
    passClass("@container w-full");
  }
}
