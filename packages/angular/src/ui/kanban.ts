import { Component, computed, Directive, ElementRef, inject, input, model, signal, viewChild } from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { CollisionPriority } from "@dnd-kit/abstract";
import { type DragEndEvent, type DragOverEvent, type DragStartEvent } from "@dnd-kit/dom";
import { dotsThreeHorizontalStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { Drag, droppable, sortable } from "@/lib/drag";
import { elementOf, hostElement } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { type DataTone, DRAG_LABELS, toneSolid } from "./data-utils";
import { dragPlugins, spaceSensors } from "./drag-utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";

const LABELS = {
  ...DRAG_LABELS,
  board: "Board",
  moved: "{name} is in {column}, at position {position} of {total}.",
  dropped: "{name} dropped in {column}, at position {position} of {total}.",
  picked: "{name} picked up in {column}, at position {position} of {total}.",
  menu: "Move {name} to another column",
  moveTo: "Move to",
  add: "Add a card to {column}",
  empty: "No cards",
  over: "Over the limit",
  count: "{count} cards",
};

export type KanbanColumn = {
  id: string;
  title: string;
  tone?: DataTone;
  /** The most cards that should be here. The count turns red above it; cards can still go in. */
  limit?: number;
};

export type KanbanCard = {
  id: string;
  /** The id of its column. */
  column: string;
  title: string;
  /** Under the title: labels, a date, people. */
  meta?: Content;
};

/** Puts a card in a column, before another card or at the end. */
function put<Card extends KanbanCard>(cards: Card[], id: string, column: string, before?: string) {
  const card = cards.find((item) => item.id === id);
  if (!card) return cards;
  const rest = cards.filter((item) => item.id !== id);
  const at = before === undefined ? -1 : rest.findIndex((item) => item.id === before);
  const next = { ...card, column };
  return at < 0 ? [...rest, next] : [...rest.slice(0, at), next, ...rest.slice(at)];
}

const CARD = "flex min-h-14 flex-col gap-2 rounded-md border border-line bg-bg p-3";

@Directive({
  selector: "[liteKanbanColumn]",
  host: { "[attr.id]": "null", "[attr.aria-label]": "ariaLabel() ?? label()", "[class]": "classes()" },
})
class Column {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  // The cards in the column come first; the column itself is for the space around them.
  private readonly over = droppable(this.id, hostElement(), CollisionPriority.Low);
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  protected readonly classes = computed(() =>
    cn("flex w-68 shrink-0 flex-col gap-2 rounded-lg bg-surface p-2 transition-colors", this.over() && "bg-muted"),
  );
}

@Directive({
  selector: "[liteKanbanItem]",
  exportAs: "liteKanbanItem",
  host: { "[attr.id]": "null", "[class]": "held() ? 'relative opacity-40' : 'relative'" },
})
class Item {
  readonly id = input.required<string>();
  readonly index = input.required<number>();
  readonly column = input.required<string>();
  /** The card itself: the menu next to it does not drag. */
  readonly handle = input.required<HTMLElement>();
  readonly held = sortable(() => ({ id: this.id(), index: this.index(), group: this.column() }), hostElement(), this.handle);
}

const inColumn = <Card extends KanbanCard>(list: Card[], column: string) => list.filter((card) => card.column === column);

/** Work in columns from start to done. Cards move by mouse, by touch (hold first), with the keys, or from their menu. */
@Component({
  selector: "lite-kanban",
  providers: [Drag],
  host: { style: "display: contents" },
  imports: [
    Attrs,
    Column,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
    Icon,
    IconButton,
    Item,
    NgTemplateOutlet,
    Portal,
    Render,
  ],
  template: `
    <ng-template #body let-item>
      @if (card()) {
        <ng-container *liteRender="card(); with: { card: item }; let text">{{ text }}</ng-container>
      } @else {
        <span class="pr-7 text-small font-medium text-fg">{{ item.title }}</span>
        @if (item.meta) {
          <span class="flex flex-wrap items-center gap-2 text-caption text-fg-muted">
            <ng-container *liteRender="item.meta; let text">{{ text }}</ng-container>
          </span>
        }
      }
    </ng-template>
    <div
      data-slot="kanban"
      role="region"
      [attr.aria-label]="l().board"
      tabindex="0"
      [class]="cn('relative flex w-full items-start gap-4 overflow-x-auto overscroll-x-contain pb-2 text-left', userClass())"
      [liteAttrs]="this"
    >
      @for (column of columns(); track column.id) {
        <section liteKanbanColumn [id]="column.id" [label]="column.title">
          <div class="flex h-8 items-center gap-2 px-1">
            <span aria-hidden="true" [class]="cn('size-2 shrink-0 rounded-full', toneSolid[column.tone ?? 'neutral'])"></span>
            <h3 class="min-w-0 truncate text-small font-semibold text-fg">{{ column.title }}</h3>
            <span
              [class]="
                cn(
                  'text-caption tabular-nums',
                  column.limit !== undefined && inColumn(shown(), column.id).length > column.limit
                    ? 'font-semibold text-danger'
                    : 'text-fg-muted'
                )
              "
            >
              <span aria-hidden="true"
                >{{ inColumn(shown(), column.id).length + (column.limit !== undefined ? "/" + column.limit : "") }}
              </span>
              <span class="sr-only"
                >{{
                  fill(l().count, { count: inColumn(shown(), column.id).length }) +
                    (column.limit !== undefined && inColumn(shown(), column.id).length > column.limit ? ", " + l().over : "")
                }}
              </span>
            </span>
            @if (onAdd()) {
              <button
                liteIconButton
                size="sm"
                [aria-label]="fill(l().add, { column: column.title })"
                (click)="onAdd()?.(column.id)"
                class="ml-auto text-fg-muted"
              >
                <svg [liteIcon]="plusStrokeIcon"></svg>
              </button>
            }
          </div>
          <ul role="list" class="flex min-h-20 flex-col gap-2">
            @for (card of inColumn(shown(), column.id); track card.id; let index = $index) {
              <li liteKanbanItem #row="liteKanbanItem" [id]="card.id" [index]="index" [column]="column.id" [handle]="handle">
                <div
                  #handle
                  role="button"
                  tabindex="0"
                  [class]="cn(CARD, 'cursor-grab transition-colors select-none hover:border-line-strong')"
                  (click)="onCardSelect()?.(card)"
                  (keydown.enter)="row.held() ? null : onCardSelect()?.(card)"
                >
                  <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: card }" />
                </div>
                <ng-container liteDropdownMenu [modal]="false">
                  <button
                    liteDropdownMenuTrigger
                    liteIconButton
                    size="sm"
                    [aria-label]="fill(l().menu, { name: card.title })"
                    class="absolute top-1.5 right-1.5 size-7 text-fg-muted"
                  >
                    <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
                  </button>
                  <div *litePortal liteDropdownMenuContent align="end" class="min-w-40">
                    <div liteDropdownMenuLabel>{{ l().moveTo }}</div>
                    @for (other of columns(); track other.id) {
                      @if (other.id !== card.column) {
                        <div liteDropdownMenuItem (select)="moveTo(card, other)">
                          <span aria-hidden="true" [class]="cn('size-2 rounded-full', toneSolid[other.tone ?? 'neutral'])"></span
                          >{{ other.title }}
                        </div>
                      }
                    }
                  </div>
                </ng-container>
              </li>
            }
            @if (inColumn(shown(), column.id).length === 0) {
              <li
                class="flex h-20 items-center justify-center rounded-md border border-dashed border-line-strong text-caption text-fg-muted"
              >
                {{ l().empty }}
              </li>
            }
          </ul>
        </section>
      }
    </div>
    <div #overlay data-dnd-overlay="true">
      @if (heldCard(); as card) {
        <div [class]="cn(CARD, 'rotate-2 cursor-grabbing border-line-strong text-left shadow-lg')">
          <ng-container [ngTemplateOutlet]="body" [ngTemplateOutletContext]="{ $implicit: card }" />
        </div>
      }
    </div>
    <span role="status" class="sr-only">{{ said() }}</span>
  `,
})
export class Kanban<Card extends KanbanCard> extends InnerAttrs {
  readonly columns = input.required<KanbanColumn[]>();
  /** All cards, in the order they have in their columns. */
  readonly cards = model<Card[]>([]);
  readonly onCardSelect = input<((card: Card) => void) | undefined>();
  /** Adds a + button to each column. */
  readonly onAdd = input<((column: string) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  readonly card = input<Content>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  /** While a card is held, the board shows where it would land; the parent hears about it at the drop. */
  protected readonly draft = signal<Card[] | null>(null);
  protected readonly held = signal<string | null>(null);
  protected readonly said = signal("");
  protected readonly shown = computed(() => this.draft() ?? this.cards());
  protected columnOf(list: Card[], key: string) {
    return this.columns().find((column) => column.id === key)?.id ?? list.find((card) => card.id === key)?.column;
  }
  /** The board after the held card is dropped on `over`. */
  protected land(list: Card[], active: string, over: string) {
    const target = this.columnOf(list, over);
    if (target === undefined || active === over) return list;
    if (over === target) return this.columnOf(list, active) === target ? list : put(list, active, target);
    const own = inColumn(list, target).map((card) => card.id);
    const [from, to] = [own.indexOf(active), own.indexOf(over)];
    // Going down in the same column it takes the place after the card under it.
    return put(list, active, target, from >= 0 && from < to ? (own[to + 1] ?? undefined) : over);
  }
  protected say(text: string, list: Card[], key: string) {
    const card = list.find((item) => item.id === key);
    if (!card) return "";
    const own = inColumn(list, card.column);
    return fill(text, {
      name: card.title,
      column: this.columns().find((column) => column.id === card.column)?.title ?? "",
      position: own.indexOf(card) + 1,
      total: own.length,
    });
  }
  protected onDragStart({ operation: { source } }: DragStartEvent) {
    this.held.set(String(source?.id));
    this.draft.set(this.cards());
    this.said.set(this.say(this.l().picked, this.cards(), String(source?.id)));
  }
  protected onDragOver(event: DragOverEvent) {
    // The cards follow `draft`; without this, dnd-kit would move the elements itself.
    event.preventDefault();
    const { source, target } = event.operation;
    if (!source || !target) return;
    const next = this.land(this.shown(), String(source.id), String(target.id));
    if (next === this.shown()) return;
    this.draft.set(next);
    this.said.set(this.say(this.l().moved, next, String(source.id)));
  }
  protected onDragEnd({ operation: { source }, canceled }: DragEndEvent) {
    const next = canceled ? this.cards() : this.shown();
    if (next.some((card, i) => card.id !== this.cards()[i]?.id || card.column !== this.cards()[i]?.column)) this.cards.set(next);
    this.said.set(this.say(canceled ? this.l().cancelled : this.l().dropped, next, String(source?.id)));
    this.draft.set(null);
    this.held.set(null);
  }
  protected moveTo(card: Card, column: KanbanColumn) {
    const next = put(this.cards(), card.id, column.id);
    this.cards.set(next);
    this.said.set(this.say(this.l().dropped, next, card.id));
  }
  protected readonly heldCard = computed(() => this.shown().find((card) => card.id === this.held()));
  private readonly overlayRef = viewChild<unknown, ElementRef<HTMLElement>>("overlay", { read: ElementRef });
  private readonly overlay = elementOf(this.overlayRef);
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly toneSolid = toneSolid;
  protected readonly inColumn = inColumn;
  protected readonly fill = fill;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
  protected readonly CARD = CARD;
  constructor() {
    super();
    const drag = inject(Drag);
    drag.setup(() => ({
      plugins: dragPlugins(this.l().help),
      sensors: spaceSensors,
      onStart: (event) => this.onDragStart(event),
      onOver: (event) => this.onDragOver(event),
      onEnd: (event) => this.onDragEnd(event),
    }));
    drag.overlay(this.overlay);
  }
}
