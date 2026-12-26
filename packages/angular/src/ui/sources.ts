import { booleanAttribute, Component, computed, inject, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Portal } from "@/lib/overlay";
import { type Content, Render } from "@/lib/render";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export type Source = {
  /** The name of the page or file. */
  title: string;
  /** Where it opens. Leave it out for a source without a link. */
  href?: string;
  /** Where it lives, such as "lite.design/guides" or "brief.pdf, page 4". Taken from `href` when left out. */
  address?: string;
  /** Icon of the site. The first letter of the title when left out. */
  icon?: Content;
};

const LABELS = {
  count: (count: number) => (count === 1 ? "1 source" : `${count} sources`),
  list: "Sources",
  mark: (number: number, title: string) => `Source ${number}, ${title}`,
  newTab: "opens in a new tab",
};

const TONES = ["bg-primary-subtle text-link", "bg-success-subtle text-success", "bg-warning-subtle text-warning"];

@Component({
  selector: "[liteSourcesSourceIcon]",
  imports: [Render],
  host: { "aria-hidden": "true", "[class]": "classes()" },
  template: ` <ng-container *liteRender="source().icon ?? source().title.charAt(0).toUpperCase(); let text">{{ text }}</ng-container> `,
})
class SourceIcon {
  readonly source = input.required<Source>();
  readonly index = input.required<number>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex shrink-0 items-center justify-center overflow-hidden rounded-full text-caption font-medium [&_img]:size-full [&_svg]:size-3",
      TONES[this.index() % TONES.length],
      this.userClass(),
    ),
  );
}

const row = "flex items-center gap-3 rounded-md px-2 py-1.5";

@Component({
  selector: "lite-sources-source-row",
  host: { style: "display: contents" },
  imports: [SourceIcon],
  template: `
    @if (!source().href) {
      <div [class]="row">
        <span liteSourcesSourceIcon [source]="source()" [index]="index()" class="size-6"></span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="truncate text-small font-medium text-fg">{{ source().title }}</span>
          @if (address()) {
            <span class="truncate text-caption text-fg-muted">{{ address() }}</span>
          }
        </span>
        @if (showIndex()) {
          <span aria-hidden="true" class="text-caption text-fg-muted tabular-nums">{{ index() + 1 }}</span>
        }
      </div>
    } @else {
      <a
        [attr.href]="source().href"
        [attr.target]="external() ? '_blank' : undefined"
        [attr.rel]="external() ? 'noopener' : undefined"
        [class]="cn(row, 'transition-colors hover:bg-muted')"
      >
        <span liteSourcesSourceIcon [source]="source()" [index]="index()" class="size-6"></span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="truncate text-small font-medium text-fg">{{ source().title }}</span>
          @if (address()) {
            <span class="truncate text-caption text-fg-muted">{{ address() }}</span>
          }
        </span>
        @if (showIndex()) {
          <span aria-hidden="true" class="text-caption text-fg-muted tabular-nums">{{ index() + 1 }}</span>
        }
        @if (external()) {
          <span class="sr-only">, {{ newTab() }}</span>
        }
      </a>
    }
  `,
})
class SourceRow {
  readonly source = input.required<Source>();
  readonly index = input.required<number>();
  readonly newTab = input.required<string>();
  readonly showIndex = input(false, { transform: booleanAttribute });
  protected readonly address = computed(
    () =>
      this.source().address ??
      this.source()
        .href?.replace(/^https?:\/\/(www\.)?/, "")
        .replace(/\/$/, ""),
  );
  protected readonly external = computed(() => /^https?:/.test(this.source().href ?? ""));
  protected readonly row = row;
  protected readonly cn = cn;
}

/** Figma `Web / Sources` Type=List: icon, title and address of each source, in the order of the marks. */
@Component({
  selector: "[liteSourceList]",
  imports: [SourceRow],
  host: { "data-slot": "source-list", role: "list", "[attr.aria-label]": "ariaLabel() ?? l().list", "[class]": "classes()" },
  template: `
    @for (source of items(); track $index + "-" + source.title; let i = $index) {
      <li>
        <lite-sources-source-row [source]="source" [index]="i" [newTab]="l().newTab" showIndex></lite-sources-source-row>
      </li>
    }
  `,
})
export class SourceList {
  readonly items = input.required<Source[]>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-0.5 rounded-lg border border-line bg-bg p-2", this.userClass()));
}

/** Figma `Web / Sources` Type=Inline: a 20px number after the sentence it supports; it opens that one source. */
@Component({
  selector: "button[liteSourceMark]",
  imports: [PopoverContent, Portal, SourceRow],
  host: { type: "button", "data-slot": "source-mark", "[attr.aria-label]": "l().mark(number(), source().title)", "[class]": "classes()" },
  hostDirectives: [Popover, PopoverTrigger],
  template: `
    {{ number() }}
    <div *litePortal litePopoverContent [aria-label]="l().mark(number(), source().title)" class="w-70 p-2">
      <lite-sources-source-row
        [source]="source()"
        [index]="number() - 1"
        [newTab]="l().newTab"
        [showIndex]="false"
      ></lite-sources-source-row>
    </div>
  `,
})
export class SourceMark {
  protected readonly popover = inject(Popover);
  readonly source = input.required<Source>();
  /** The place of the source in the list, from 1. */
  readonly number = input(1, { transform: numberAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "relative inline-flex size-5 cursor-pointer items-center justify-center rounded-sm bg-muted align-middle text-caption font-medium text-fg-muted tabular-nums transition-colors before:absolute before:-inset-0.5 hover:text-fg data-[state=open]:text-fg",
      this.userClass(),
    ),
  );
}

/** Figma `Web / Sources` Type=Summary: up to three site icons and the count, opening the list in a popover. */
@Component({
  selector: "button[liteSources]",
  imports: [PopoverContent, Portal, SourceIcon, SourceList],
  host: { type: "button", "data-slot": "sources", "[class]": "classes()" },
  hostDirectives: [{ directive: Popover, inputs: ["open"], outputs: ["openChange"] }, PopoverTrigger],
  template: `
    <span aria-hidden="true" class="flex -space-x-1.5">
      @for (source of items().slice(0, 3); track $index + "-" + source.title; let i = $index) {
        <span liteSourcesSourceIcon [source]="source" [index]="i" class="size-5 border border-bg"></span>
      }</span
    >&ngsp;{{ l().count(items().length) }}
    <div *litePortal litePopoverContent [aria-label]="l().list" class="w-80 max-w-[calc(100vw-2rem)] p-0">
      <ol liteSourceList [items]="items()" [labels]="labels()" class="border-0 bg-transparent"></ol>
    </div>
  `,
})
export class Sources {
  protected readonly popover = inject(Popover);
  readonly items = input.required<Source[]>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex h-8 w-fit cursor-pointer items-center gap-2 rounded-full border border-line px-2.5 text-caption text-fg transition-colors hover:bg-muted data-[state=open]:bg-muted",
      this.userClass(),
    ),
  );
}
