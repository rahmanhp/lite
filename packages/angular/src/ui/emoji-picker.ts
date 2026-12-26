import { Component, computed, ElementRef, input, linkedSignal, output, signal, viewChild } from "@angular/core";
import {
  basketballStrokeIcon,
  cakeStrokeIcon,
  carSimpleStrokeIcon,
  handWavingStrokeIcon,
  heartStrokeIcon,
  leafStrokeIcon,
  lightbulbStrokeIcon,
  magnifyingStrokeIcon,
  placeholderStrokeIcon,
  smileyStrokeIcon,
} from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, uid } from "@/lib/reactive";
import { EMOJI_GROUPS, type EmojiGroup } from "./emoji-data";
import { fieldText } from "./input-utils";

const LABELS = { search: "Search emoji", groups: "Groups", empty: "No emoji found", hint: "Pick an emoji", results: "Results" };

const ICONS: Record<string, string> = {
  smileys: smileyStrokeIcon,
  people: handWavingStrokeIcon,
  nature: leafStrokeIcon,
  food: cakeStrokeIcon,
  activities: basketballStrokeIcon,
  travel: carSimpleStrokeIcon,
  objects: lightbulbStrokeIcon,
  symbols: heartStrokeIcon,
};

const COLUMNS = 8;

/**
 * Emoji in groups, with a search. The focus stays in the search field while the arrow keys move over the grid and
 * Enter picks, so people can type and choose without a mouse. Put it in a Popover to open it from a button.
 */
@Component({
  selector: "[liteEmojiPicker]",
  imports: [Icon],
  host: { "data-slot": "emoji-picker", "[class]": "classes()" },
  template: `
    <div class="flex h-10 shrink-0 items-center gap-2 border-b border-line px-3 text-small">
      <svg [liteIcon]="magnifyingStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>
      <input
        #fieldRef
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        [attr.aria-controls]="id + '-list'"
        [attr.aria-activedescendant]="current() ? id + '-' + Math.min(active(), flat().length - 1) : undefined"
        [attr.aria-label]="l().search"
        [attr.placeholder]="l().search"
        autocomplete="off"
        [value]="query()"
        (input)="onInputInput($event)"
        (keydown)="onKeyDown($event)"
        [class]="fieldText"
      />
    </div>
    @if (words().length === 0) {
      <div role="group" [attr.aria-label]="l().groups" class="flex shrink-0 justify-between border-b border-line px-2 py-1">
        @for (g of groups(); track g.id) {
          <button
            type="button"
            [attr.aria-label]="g.label"
            [attr.aria-pressed]="g.id === group()"
            (click)="jump(g)"
            [class]="
              cn(
                'flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors',
                g.id === group() ? 'bg-primary-subtle text-link' : 'text-fg-muted hover:bg-muted hover:text-fg'
              )
            "
          >
            <svg [liteIcon]="ICONS[g.id] ?? placeholderStrokeIcon" class="size-4.5"></svg>
          </button>
        }
      </div>
    }
    <!-- Scrolling with a wheel or a finger moves the marked group along. -->
    <div
      #listRef
      [attr.id]="id + '-list'"
      role="listbox"
      [attr.aria-label]="l().search"
      (scroll)="onDivScroll($event)"
      [class]="cn('relative h-60 overflow-y-auto overscroll-contain px-2 pb-2', shown().length === 0 && 'hidden')"
    >
      @for (g of shown(); track g.id; let i = $index) {
        <div role="group" [attr.aria-labelledby]="id + '-' + g.id">
          <p [attr.id]="id + '-' + g.id" class="sticky top-0 z-10 flex h-7 items-center bg-bg px-1 text-caption font-medium text-fg-muted">
            {{ g.label }}
          </p>
          <div role="presentation" class="grid grid-cols-8">
            @for (item of g.emojis; track item.emoji; let j = $index) {
              <span
                [attr.id]="id + '-' + (starts()[i] + j)"
                role="option"
                [attr.aria-selected]="starts()[i] + j === active()"
                [attr.aria-label]="item.name"
                (pointermove)="starts()[i] + j !== active() ? active.set(starts()[i] + j) : null"
                (click)="selected.emit(item.emoji)"
                [class]="
                  cn(
                    'flex h-9 cursor-pointer items-center justify-center rounded-md text-h4 leading-none select-none active:scale-90',
                    starts()[i] + j === active() && 'bg-muted'
                  )
                "
                >{{ item.emoji }}</span
              >
            }
          </div>
        </div>
      }
    </div>
    @if (shown().length === 0) {
      <p role="status" class="flex h-60 items-center justify-center text-small text-fg-muted">{{ l().empty }}</p>
    }
    <div aria-hidden="true" class="flex h-10 shrink-0 items-center gap-2 border-t border-line px-3 text-caption text-fg-muted">
      @if (current()) {
        <span class="text-h5 leading-none">{{ current().emoji }}</span>
        <span class="truncate first-letter:uppercase">{{ current().name }}</span>
      } @else {
        {{ l().hint }}
      }
    </div>
  `,
})
export class EmojiPicker {
  /** Your own groups, or `EMOJI_GROUPS` with one of recent emoji in front. */
  readonly groups = input<EmojiGroup[]>(EMOJI_GROUPS);
  readonly labels = input<Partial<typeof LABELS>>();
  readonly selected = output<string>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  private readonly listRef = viewChild<unknown, ElementRef<HTMLDivElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  protected readonly query = signal("");
  protected readonly active = signal(0);
  protected readonly group = linkedSignal(() => this.groups()[0]?.id);
  protected readonly words = computed(() => this.query().trim().toLowerCase().split(/\s+/).filter(Boolean));
  protected readonly found = computed(() =>
    this.groups()
      .flatMap((g) => g.emojis)
      .filter(({ name, words: more }) => this.words().every((word) => `${name} ${more ?? ""}`.includes(word))),
  );
  protected readonly shown = computed<EmojiGroup[]>(() =>
    this.words().length === 0
      ? this.groups()
      : this.found().length > 0
        ? [
            {
              id: "results",
              label: this.l().results,
              emojis: this.found().filter((e, i) => this.found().findIndex((o) => o.emoji === e.emoji) === i),
            },
          ]
        : [],
  );
  protected readonly starts = computed(() =>
    this.shown().map((_, i) =>
      this.shown()
        .slice(0, i)
        .reduce((sum, g) => sum + g.emojis.length, 0),
    ),
  );
  protected readonly flat = computed(() => this.shown().flatMap((g) => g.emojis));
  protected readonly current = computed(() => this.flat()[Math.min(this.active(), this.flat().length - 1)]);
  protected move(to: number) {
    const next = Math.min(this.flat().length - 1, Math.max(0, to));
    this.active.set(next);
    const el = document.getElementById(`${this.id}-${next}`);
    const box = this.list();
    if (!el || !box) return;
    // Scroll the grid only, past the sticky heading of the group.
    const top = el.offsetTop - 28;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 4;
  }
  protected onKeyDown(event: KeyboardEvent) {
    if (event.isComposing || this.flat().length === 0) return;
    const g = this.starts().filter((start) => start <= this.active()).length - 1;
    const column = (this.active() - this.starts()[g]) % COLUMNS;
    const size = this.shown()[g].emojis.length;
    if (event.key === "Enter") this.selected.emit(this.current().emoji);
    else if (event.key === "ArrowRight") this.move(this.active() + 1);
    else if (event.key === "ArrowLeft") this.move(this.active() - 1);
    else if (event.key === "ArrowDown") {
      const next = this.active() + COLUMNS;
      if (next < this.starts()[g] + size) this.move(next);
      else if (Math.floor((this.active() - this.starts()[g]) / COLUMNS) < Math.floor((size - 1) / COLUMNS))
        this.move(this.starts()[g] + size - 1);
      else if (this.shown()[g + 1])
        this.move(Math.min(this.starts()[g + 1] + column, this.starts()[g + 1] + this.shown()[g + 1].emojis.length - 1));
    } else if (event.key === "ArrowUp") {
      if (this.active() - COLUMNS >= this.starts()[g]) this.move(this.active() - COLUMNS);
      else if (g > 0) {
        const last = this.shown()[g - 1].emojis.length - 1;
        this.move(this.starts()[g - 1] + Math.min(last, last - (last % COLUMNS) + column));
      }
    } else return;
    event.preventDefault();
  }
  protected jump(to: EmojiGroup) {
    const list = this.list();
    const heading = document.getElementById(`${this.id}-${to.id}`)?.parentElement;
    if (heading && list) list.scrollTop = heading.offsetTop;
    this.group.set(to.id);
    this.active.set(this.starts()[this.groups().indexOf(to)]);
    this.field()?.focus({ preventScroll: true });
  }
  protected onInputInput(event: Event) {
    const list = this.list();
    this.query.set((event.target as HTMLInputElement).value);
    this.active.set(0);
    if (list) list.scrollTop = 0;
  }
  protected onDivScroll(event: Event) {
    if (this.words().length > 0) return;
    const box = event.currentTarget as HTMLDivElement;
    const at = Array.from(box.children).filter((child) => (child as HTMLElement).offsetTop <= box.scrollTop + 8).length - 1;
    if (this.groups()[at] && this.groups()[at].id !== this.group()) this.group.set(this.groups()[at].id);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-76 flex-col overflow-hidden rounded-lg bg-bg text-fg", this.userClass()));
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly Math = Math;
  protected readonly fieldText = fieldText;
  protected readonly cn = cn;
  protected readonly ICONS = ICONS;
  protected readonly placeholderStrokeIcon = placeholderStrokeIcon;
}
