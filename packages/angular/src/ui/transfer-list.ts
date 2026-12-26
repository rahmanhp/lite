import { booleanAttribute, Component, computed, ElementRef, input, model, output, signal, viewChild } from "@angular/core";
import {
  checkStrokeIcon,
  chevronLeftStrokeIcon,
  chevronRightStrokeIcon,
  chevronsLeftStrokeIcon,
  chevronsRightStrokeIcon,
} from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, uid } from "@/lib/reactive";
import { checkboxVariants } from "./checkbox";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";
import { SearchInput } from "./search-input";

const LABELS = {
  available: "Available",
  chosen: "Chosen",
  search: "Search {list}",
  empty: "Nothing here",
  noMatch: "Nothing found",
  count: "{selected} of {total}",
  add: "Move selected to {list}",
  addAll: "Move all to {list}",
  moved: "{count} moved to {list}",
};

export type TransferItem = { id: string; label: string; detail?: string; disabled?: boolean };

@Component({
  selector: "[liteTransferListPane]",
  imports: [Icon, SearchInput],
  host: {
    "[attr.title]": "null",
    "[attr.aria-labelledby]": "ariaLabelledby() ?? id + '-title'",
    class: "flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-bg",
  },
  template: `
    <header class="flex h-10 items-center justify-between gap-2 border-b border-line px-3">
      <h3 [attr.id]="id + '-title'" class="truncate text-small font-medium text-fg">{{ title() }}</h3>
      <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{
        fill(labels().count, { selected: picked().length, total: items().length })
      }}</span>
    </header>
    @if (searchable()) {
      <div class="border-b border-line p-2">
        <div
          liteSearchInput
          size="sm"
          [aria-label]="fill(labels().search, { list: title() })"
          [placeholder]="fill(labels().search, { list: title() })"
          [value]="query()"
          (valueChange)="onSearchInputUpdateModelValue($event)"
        ></div>
      </div>
    }
    <div class="relative h-56">
      <ul
        #listRef
        role="listbox"
        tabindex="0"
        aria-multiselectable="true"
        [attr.aria-labelledby]="id + '-title'"
        [attr.aria-activedescendant]="active() >= 0 ? id + '-' + rows()[active()].id : undefined"
        (keydown)="onKeyDown($event)"
        class="group/list relative h-full overflow-y-auto overscroll-contain p-1 focus-visible:-outline-offset-2"
      >
        @for (item of rows(); track item.id; let i = $index) {
          <li
            [attr.id]="id + '-' + item.id"
            role="option"
            [attr.aria-selected]="picked().includes(item.id)"
            [attr.aria-disabled]="item.disabled || undefined"
            (click)="wanted.set(i); toggle(item)"
            (dblclick)="!item.disabled ? move.emit([item.id]) : null"
            [class]="
              cn(
                'flex min-h-9 animate-fade-in items-center gap-2.5 rounded-sm px-2 py-1 text-small text-fg transition-colors select-none',
                item.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-muted',
                i === active() && 'group-focus-visible/list:bg-muted'
              )
            "
          >
            <span
              aria-hidden="true"
              [attr.data-state]="picked().includes(item.id) ? 'checked' : 'unchecked'"
              [class]="cn(checkboxVariants({ size: 'md' }), 'cursor-[inherit]')"
            >
              @if (picked().includes(item.id)) {
                <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in"></svg>
              }
            </span>
            <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
            @if (item.detail) {
              <span class="shrink-0 text-caption text-fg-muted">{{ item.detail }}</span>
            }
          </li>
        }
      </ul>
      @if (rows().length === 0) {
        <p class="pointer-events-none absolute inset-0 flex items-center justify-center text-small text-fg-muted">
          {{ items().length === 0 ? labels().empty : labels().noMatch }}
        </p>
      }
    </div>
  `,
})
class Pane {
  readonly title = input.required<string>();
  readonly items = input.required<TransferItem[]>();
  readonly picked = input.required<string[]>();
  readonly searchable = input(false, { transform: booleanAttribute });
  readonly labels = input.required<typeof LABELS>();
  readonly pick = output<string[]>();
  readonly move = output<string[]>();
  protected readonly id = uid();
  private readonly listRef = viewChild<unknown, ElementRef<HTMLUListElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  protected readonly query = signal("");
  protected readonly wanted = signal(0);
  protected readonly rows = computed(() =>
    this.items().filter((item) => `${item.label} ${item.detail ?? ""}`.toLowerCase().includes(this.query().trim().toLowerCase())),
  );
  protected readonly active = computed(() => Math.min(this.wanted(), this.rows().length - 1));
  protected readonly free = computed(() =>
    this.rows()
      .filter((item) => !item.disabled)
      .map((item) => item.id),
  );
  protected readonly on = computed(() => this.free().filter((item) => this.picked().includes(item)).length);
  protected toggle(item: TransferItem) {
    if (!item.disabled)
      this.pick.emit(this.picked().includes(item.id) ? this.picked().filter((other) => other !== item.id) : [...this.picked(), item.id]);
  }
  protected go(to: number) {
    this.wanted.set(to);
    const box = this.list();
    const row = box?.children[to] as HTMLElement | undefined;
    if (!box || !row) return;
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - 4;
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight + 4;
  }
  protected onKeyDown(event: KeyboardEvent) {
    if (this.rows().length === 0) return;
    if (event.key === "ArrowDown") this.go(Math.min(this.rows().length - 1, this.active() + 1));
    else if (event.key === "ArrowUp") this.go(Math.max(0, this.active() - 1));
    else if (event.key === "Home") this.go(0);
    else if (event.key === "End") this.go(this.rows().length - 1);
    else if (event.key === " ") this.toggle(this.rows()[this.active()]);
    else if (event.key === "Enter")
      this.move.emit(this.picked().length > 0 ? this.picked() : this.rows()[this.active()].disabled ? [] : [this.rows()[this.active()].id]);
    else if (event.key.toLowerCase() === "a" && (event.metaKey || event.ctrlKey))
      this.pick.emit(this.on() === this.free().length ? [] : this.free());
    else return;
    event.preventDefault();
  }
  protected onSearchInputUpdateModelValue(next: string) {
    this.query.set(next);
    this.wanted.set(0);
  }
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  protected readonly fill = fill;
  protected readonly cn = cn;
  protected readonly checkboxVariants = checkboxVariants;
  protected readonly checkStrokeIcon = checkStrokeIcon;
}

const freeIn = (list: TransferItem[]) => list.filter((item) => !item.disabled).map((item) => item.id);

/**
 * Two lists side by side, or one above the other where it is narrow. Check items and move them with the buttons
 * between the lists, press Enter, or double-click one.
 */
@Component({
  selector: "[liteTransferList]",
  imports: [Icon, IconButton, Pane],
  host: { "data-slot": "transfer-list", "[class]": "classes()" },
  template: `
    <div class="flex flex-col gap-3 @[30rem]:flex-row @[30rem]:items-center">
      <div class="flex min-w-0 flex-1 *:flex-1">
        <section
          liteTransferListPane
          [title]="l().available"
          [items]="available()"
          [picked]="pickedIn(available())"
          (pick)="picked.set([...picked().filter((itemId) => !available().some((item) => item.id === itemId)), ...$event])"
          (move)="move($event, 'chosen')"
          [searchable]="searchable()"
          [labels]="l()"
        ></section>
      </div>
      <div class="flex justify-center gap-1 @[30rem]:flex-col">
        @for (item of actions(); track item.label) {
          @let label = item.label;
          @let ids = item.ids;
          @let to = item.to;
          @let Icon = item.Icon;
          <button
            liteIconButton
            size="sm"
            variant="secondary"
            [aria-label]="label"
            [aria-disabled]="ids.length === 0 || undefined"
            (click)="move([...ids], to)"
          >
            <svg [liteIcon]="Icon" class="rotate-90 @[30rem]:rotate-0"></svg>
          </button>
        }
      </div>
      <div class="flex min-w-0 flex-1 *:flex-1">
        <section
          liteTransferListPane
          [title]="l().chosen"
          [items]="chosen()"
          [picked]="pickedIn(chosen())"
          (pick)="picked.set([...picked().filter((itemId) => !chosen().some((item) => item.id === itemId)), ...$event])"
          (move)="move($event, 'available')"
          [searchable]="searchable()"
          [labels]="l()"
        ></section>
      </div>
    </div>
    <span role="status" class="sr-only">{{ said() }}</span>
  `,
})
export class TransferList {
  readonly items = input.required<TransferItem[]>();
  /** Ids in the second list, in their order. */
  readonly value = model<string[]>([]);
  /** Shows a search field above each list. */
  readonly searchable = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly picked = signal<string[]>([]);
  protected readonly said = signal("");
  protected readonly chosen = computed(() => this.value().flatMap((itemId) => this.items().find((item) => item.id === itemId) ?? []));
  protected readonly available = computed(() => this.items().filter((item) => !this.value().includes(item.id)));
  protected pickedIn(list: TransferItem[]) {
    return list.filter((item) => this.picked().includes(item.id)).map((item) => item.id);
  }
  protected move(ids: string[], to: "available" | "chosen") {
    if (ids.length === 0) return;
    this.value.set(to === "chosen" ? [...this.value(), ...ids] : this.value().filter((itemId) => !ids.includes(itemId)));
    this.picked.set(this.picked().filter((itemId) => !ids.includes(itemId)));
    this.said.set(fill(this.l().moved, { count: ids.length, list: this.l()[to] }));
  }
  protected readonly actions = computed(
    () =>
      [
        {
          label: fill(this.l().addAll, { list: this.l().chosen }),
          ids: freeIn(this.available()),
          to: "chosen",
          Icon: chevronsRightStrokeIcon,
        },
        {
          label: fill(this.l().add, { list: this.l().chosen }),
          ids: this.pickedIn(this.available()),
          to: "chosen",
          Icon: chevronRightStrokeIcon,
        },
        {
          label: fill(this.l().add, { list: this.l().available }),
          ids: this.pickedIn(this.chosen()),
          to: "available",
          Icon: chevronLeftStrokeIcon,
        },
        {
          label: fill(this.l().addAll, { list: this.l().available }),
          ids: freeIn(this.chosen()),
          to: "available",
          Icon: chevronsLeftStrokeIcon,
        },
      ] as const,
  );
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("@container w-full", this.userClass()));
}
