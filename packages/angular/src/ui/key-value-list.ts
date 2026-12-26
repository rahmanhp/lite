import { afterRenderEffect, Component, computed, input, signal } from "@angular/core";
import { checkStrokeIcon, copyStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { fieldAction, fill } from "./input-utils";

const LABELS = { copy: "Copy {name}", copied: "Copied", empty: "Not set" };

export type KeyValueItem = {
  /** The name of the fact. */
  label: string;
  /** The fact. Leave it out when it is not known: the row says so. */
  value?: Content;
  icon?: Content;
  /** Adds a button that copies this text. */
  copy?: string;
};

/** A small button that copies a text and shows a check for two seconds. */
@Component({
  selector: "lite-copy-action",
  imports: [Icon],
  host: { style: "display: contents" },
  template: `
    <button type="button" [attr.aria-label]="label()" (click)="onButtonClick()" [class]="cn(fieldAction, userClass())">
      @if (copied()) {
        <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in text-success"></svg>
      } @else {
        <svg [liteIcon]="copyStrokeIcon"></svg>
      }
    </button>
    <span role="status" class="sr-only">{{ copied() ? done() : "" }}</span>
  `,
})
export class CopyAction {
  readonly text = input.required<string>();
  readonly label = input.required<string>();
  readonly done = input.required<string>();
  protected readonly copied = signal(false);
  protected onButtonClick() {
    navigator.clipboard?.writeText(this.text()).then(
      () => this.copied.set(true),
      () => undefined,
    );
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly fieldAction = fieldAction;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly copyStrokeIcon = copyStrokeIcon;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.copied()) return;
      const timer = setTimeout(() => this.copied.set(false), 2000);
      onCleanup(() => clearTimeout(timer));
    });
  }
}

/** The facts about one thing, such as an order or a server: each name with its value. */
@Component({
  selector: "[liteKeyValueList]",
  imports: [Attrs, CopyAction, Render],
  template: `
    <dl
      data-slot="key-value-list"
      [class]="
        cn(
          'w-full text-left',
          layout() === 'rows' && 'divide-y divide-line',
          layout() === 'stacked' && 'flex flex-col gap-4',
          layout() === 'grid' && 'grid grid-cols-1 gap-x-6 gap-y-4 @min-[22rem]:grid-cols-2 @min-[40rem]:grid-cols-3',
          userClass()
        )
      "
      [liteAttrs]="this"
    >
      @for (item of items(); track item.label) {
        <div
          [class]="
            cn(
              'flex min-w-0',
              layout() === 'rows'
                ? 'min-h-11 flex-col justify-center gap-0.5 py-2 @min-[22rem]:flex-row @min-[22rem]:items-center @min-[22rem]:justify-between @min-[22rem]:gap-4'
                : 'flex-col gap-1'
            )
          "
        >
          <dt class="flex shrink-0 items-center gap-2 text-small text-fg-muted [&_svg]:size-4 [&_svg]:shrink-0">
            <ng-container *liteRender="item.icon; let text">{{ text }}</ng-container
            >&ngsp;{{ item.label }}
          </dt>
          <dd
            [class]="
              cn(
                'flex min-w-0 items-center gap-1 text-small font-medium text-fg',
                layout() === 'rows' && '@min-[22rem]:justify-end @min-[22rem]:text-right'
              )
            "
          >
            @if (item.value === undefined || item.value === null || item.value === "") {
              <span class="font-regular text-fg-muted">{{ l().empty }}</span>
            } @else {
              <span class="min-w-0 wrap-anywhere">
                <ng-container *liteRender="item.value; let text">{{ text }}</ng-container>
              </span>
            }
            @if (item.copy !== undefined) {
              <lite-copy-action [text]="item.copy" [label]="fill(l().copy, { name: item.label })" [done]="l().copied"></lite-copy-action>
            }
          </dd>
        </div>
      }
    </dl>
  `,
})
export class KeyValueList extends InnerAttrs {
  readonly items = input.required<KeyValueItem[]>();
  /** `rows` has the name left and the value right, `stacked` has the value under the name, `grid` sets those in columns. */
  readonly layout = input<"rows" | "stacked" | "grid">("rows");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly fill = fill;
  constructor() {
    super();
    passClass("@container w-full");
  }
}
