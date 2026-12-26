import { Component, computed, input, linkedSignal, numberAttribute } from "@angular/core";
import { caretRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { fill } from "./input-utils";
import { CopyAction } from "./key-value-list";

const LABELS = {
  json: "JSON",
  copy: "Copy JSON",
  copied: "Copied",
  expand: "Open all",
  collapse: "Close all",
  items: "{count} items",
  oneItem: "1 item",
  keys: "{count} keys",
  oneKey: "1 key",
  more: "Show {count} more",
};

type Labels = typeof LABELS;

const isBranch = (value: unknown): value is object => typeof value === "object" && value !== null;

@Component({
  selector: "lite-json-viewer-leaf",
  host: { style: "display: contents" },
  template: `
    @if (typeof value() === "string") {
      <span class="text-success">{{ JSON.stringify(value()) }}</span>
    } @else if (typeof value() === "number") {
      <span class="text-link">{{ String(value()) }}</span>
    } @else if (typeof value() === "boolean") {
      <span class="text-warning">{{ String(value()) }}</span>
    } @else {
      <span class="text-fg-muted">{{ value() === undefined ? "undefined" : String(value()) }}</span>
    }
  `,
})
class Leaf {
  readonly value = input.required<unknown>();
  protected readonly JSON = JSON;
  protected readonly String = String;
}

@Component({
  selector: "[liteJsonViewerNode]",
  imports: [Icon, Leaf],
  host: { "[attr.name]": "null", "[class]": "classes()" },
  template: `
    @if (!isBranch(value())) {
      @if (name() !== undefined) {
        <span class="text-fg">{{ name() }}</span>
        <span class="text-fg-muted">: </span>
      }
      <lite-json-viewer-leaf [value]="value()"></lite-json-viewer-leaf>
    } @else if (count() === 0) {
      @if (name() !== undefined) {
        <span class="text-fg">{{ name() }}</span>
        <span class="text-fg-muted">: </span>
      }
      <span class="text-fg-muted">{{ startEnd()[0] }}{{ startEnd()[1] }}</span>
    } @else {
      <button
        type="button"
        [attr.aria-expanded]="openNow()"
        (click)="openNow.set(!openNow())"
        class="flex cursor-pointer items-center rounded-sm py-px pr-1.5 whitespace-pre transition-colors hover:bg-muted"
      >
        <span class="flex w-5 shrink-0 justify-center">
          <svg [liteIcon]="caretRightStrokeIcon" [class]="cn('size-3 text-fg-muted transition-transform', openNow() && 'rotate-90')"></svg>
        </span>
        <span>
          @if (name() !== undefined) {
            <span class="text-fg">{{ name() }}</span>
            <span class="text-fg-muted">: </span>
          }
          <span class="text-fg-muted"
            >{{ startEnd()[0] + (openNow() ? "" : "…" + startEnd()[1]) }}&ngsp;<span class="text-caption">{{ size() }}</span>
          </span>
        </span>
      </button>
      @if (openNow()) {
        <ul role="list" class="ml-2.5 border-l border-line pl-2">
          @for (entry of entries().slice(0, shown()); track entry[0]) {
            <li
              liteJsonViewerNode
              [name]="entry[0]"
              [value]="entry[1]"
              [level]="level() + 1"
              [open]="open()"
              [pageSize]="pageSize()"
              [l]="l()"
            ></li>
          }
          @if (count() > shown()) {
            <li class="py-px pl-5">
              <button
                type="button"
                (click)="shown.set(shown() + pageSize())"
                class="cursor-pointer rounded-sm font-sans text-caption font-medium text-link hover:underline"
              >
                {{ fill(l().more, { count: Math.min(pageSize(), count() - shown()) }) }}
              </button>
            </li>
          }
        </ul>
        <span aria-hidden="true" class="block pl-5 text-fg-muted">{{ startEnd()[1] }}</span>
      }
    }
  `,
})
class Node {
  readonly name = input<string>();
  readonly value = input.required<unknown>();
  readonly level = input.required<number>();
  readonly open = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly l = input.required<Labels>();
  protected readonly openNow = linkedSignal(() => this.level() < this.open());
  protected readonly shown = linkedSignal(() => this.pageSize());
  protected readonly list = computed(() => Array.isArray(this.value()));
  protected readonly entries = computed<[string, unknown][]>(() => {
    const value = this.value();
    if (Array.isArray(value)) return value.map((item, i) => [String(i), item]);
    return isBranch(value) ? Object.entries(value) : [];
  });
  protected readonly count = computed(() => this.entries().length);
  protected readonly size = computed(() =>
    fill(this.list() ? (this.count() === 1 ? this.l().oneItem : this.l().items) : this.count() === 1 ? this.l().oneKey : this.l().keys, {
      count: this.count(),
    }),
  );
  protected readonly classes = computed(() => (this.count() === 0 ? "py-px pl-5 whitespace-pre" : ""));
  protected readonly startEnd = computed(() => (this.list() ? "[]" : "{}"));
  protected readonly isBranch = isBranch;
  protected readonly caretRightStrokeIcon = caretRightStrokeIcon;
  protected readonly cn = cn;
  protected readonly fill = fill;
  protected readonly Math = Math;
}

/** Data as a tree that opens and closes, colored by kind, with a button that copies all of it. */
@Component({
  selector: "[liteJsonViewer]",
  imports: [CopyAction, Node],
  host: { "[attr.title]": "null", "data-slot": "json-viewer", "[class]": "classes()" },
  template: `
    <div class="flex h-10 items-center gap-1 border-b border-line bg-surface pr-2 pl-4">
      <span class="min-w-0 flex-1 truncate text-caption font-medium text-fg-muted">{{ title() ?? l().json }}</span>
      <button
        type="button"
        (click)="depth.set({ levels: all() ? 1 : Infinity, run: depth().run + 1 })"
        class="h-6 shrink-0 cursor-pointer rounded-sm px-2 text-caption font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg"
      >
        {{ all() ? l().collapse : l().expand }}
      </button>
      <lite-copy-action [text]="JSON.stringify(value(), null, 2) ?? ''" [label]="l().copy" [done]="l().copied"></lite-copy-action>
    </div>
    <div
      role="region"
      [attr.aria-label]="title() ?? l().json"
      tabindex="0"
      class="max-h-96 overflow-auto py-2 pr-4 pl-2 font-mono text-code -outline-offset-2"
    >
      @for (key of [depth().run]; track "" + key) {
        <ul role="list" class="min-w-max">
          <li liteJsonViewerNode [value]="value()" [level]="0" [open]="depth().levels" [pageSize]="pageSize()" [l]="l()"></li>
        </ul>
      }
    </div>
  `,
})
export class JsonViewer {
  readonly title = input<string>();
  /** Anything `JSON.stringify` can write. */
  readonly value = input.required<unknown>();
  /** Levels that are open at the start. */
  readonly defaultDepth = input(1, { transform: numberAttribute });
  /** Entries of a list or an object shown at first; a button shows more. */
  readonly pageSize = input(50, { transform: numberAttribute });
  readonly labels = input<Partial<Labels>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  // "Open all" and "Close all" build the tree again with another depth.
  protected readonly depth = linkedSignal(() => ({ levels: this.defaultDepth(), run: 0 }));
  protected readonly all = computed(() => this.depth().levels === Infinity);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()));
  protected readonly Infinity = Infinity;
  protected readonly JSON = JSON;
}
