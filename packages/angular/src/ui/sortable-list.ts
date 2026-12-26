import { booleanAttribute, Component, computed, ElementRef, inject, Injector, input, model, signal, viewChild } from "@angular/core";
import { type DragEndEvent, type DragOverEvent, type DragStartEvent } from "@dnd-kit/dom";
import { arrowDownStrokeIcon, arrowUpStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Drag, sortable } from "@/lib/drag";
import { elementOf, hostElement } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { DRAG_LABELS, DragHandle } from "./data-utils";
import { arrayMove, defaultSensors, dragPlugins, upAndDown } from "./drag-utils";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";
import { keepFocus } from "@/lib/focus";

const LABELS = { ...DRAG_LABELS, up: "Move {name} up", down: "Move {name} down" };

export type SortableItem = {
  id: string;
  /** The name: shown on the row and read out while it moves. */
  label: string;
  detail?: string;
  icon?: Content;
  disabled?: boolean;
};

@Component({
  selector: "[liteSortableListSortableRow]",
  imports: [DragHandle],
  host: { "[attr.name]": "null", "[class]": "classes()" },
  template: `
    <button
      liteDragHandle
      #handleRef
      [aria-label]="name()"
      [aria-disabled]="item().disabled || undefined"
      [class]="cn(item().disabled && 'pointer-events-none opacity-50')"
    ></button>
    <ng-content />
  `,
})
class SortableRow {
  readonly item = input.required<SortableItem>();
  readonly index = input.required<number>();
  readonly name = input.required<string>();
  private readonly handleRef = viewChild<unknown, ElementRef<HTMLElement>>("handleRef", { read: ElementRef });
  protected readonly handle = elementOf(this.handleRef);
  protected readonly held = sortable(
    () => ({ id: this.item().id, index: this.index(), disabled: Boolean(this.item().disabled) }),
    hostElement(),
    this.handle,
  );
  protected readonly classes = computed(() =>
    cn(
      "flex min-h-12 items-center gap-2 rounded-md border border-line bg-bg py-1.5 pr-1.5 pl-2",
      this.held() && "relative z-10 border-line-strong shadow-lg",
      this.item().disabled && "bg-surface",
    ),
  );
  protected readonly cn = cn;
}

/** A list people put in their own order: drag a row by its handle, use the keyboard, or press the arrows. */
@Component({
  selector: "lite-sortable-list",
  providers: [Drag],
  host: { style: "display: contents" },
  imports: [Attrs, Icon, IconButton, Render, SortableRow],
  template: `
    <ol data-slot="sortable-list" role="list" [class]="cn('flex w-full flex-col gap-2 text-left', userClass())" [liteAttrs]="this">
      @for (item of shown(); track item.id; let index = $index) {
        <li liteSortableListSortableRow [item]="item" [index]="index" [name]="fill(l().drag, { name: item.label })">
          @if (this.item()) {
            <div class="min-w-0 flex-1">
              <ng-container *liteRender="this.item(); with: { item: item, index: index }; let text">{{ text }}</ng-container>
            </div>
          } @else {
            @if (item.icon) {
              <span class="flex shrink-0 text-fg-muted [&_svg]:size-4.5">
                <ng-container *liteRender="item.icon; let text">{{ text }}</ng-container>
              </span>
            }
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate text-small font-medium text-fg">{{ item.label }}</span>
              @if (item.detail) {
                <span class="truncate text-caption text-fg-muted">{{ item.detail }}</span>
              }
            </span>
          }
          @if (moveButtons()) {
            <span class="flex shrink-0">
              <button
                liteIconButton
                size="sm"
                [aria-label]="fill(l().up, { name: item.label })"
                [aria-disabled]="index === 0 || item.disabled"
                (click)="!item.disabled ? move(index, index - 1) : null"
                class="text-fg-muted"
              >
                <svg [liteIcon]="arrowUpStrokeIcon"></svg>
              </button>
              <button
                liteIconButton
                size="sm"
                [aria-label]="fill(l().down, { name: item.label })"
                [aria-disabled]="index === shown().length - 1 || item.disabled"
                (click)="!item.disabled ? move(index, index + 1) : null"
                class="text-fg-muted"
              >
                <svg [liteIcon]="arrowDownStrokeIcon"></svg>
              </button>
            </span>
          }
        </li>
      }
    </ol>
    <span role="status" class="sr-only">{{ said() }}</span>
  `,
})
export class SortableList<Item extends SortableItem> extends InnerAttrs {
  private readonly injector = inject(Injector);
  readonly items = model<Item[]>([]);
  /** Up and down buttons, for people who can't drag. Turn them off only when there is another way to set the order. */
  readonly moveButtons = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  readonly item = input<Content>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  /** The order while a row is held; the parent hears about it at the drop. */
  protected readonly draft = signal<Item[] | null>(null);
  protected readonly shown = computed(() => this.draft() ?? this.items());
  protected readonly said = signal("");
  protected at(id: unknown) {
    return this.shown().findIndex((item) => item.id === id);
  }
  protected say(text: string, id: unknown) {
    return fill(text, { name: this.shown()[this.at(id)]?.label ?? "", position: this.at(id) + 1, total: this.shown().length });
  }
  protected move(from: number, to: number) {
    if (to < 0 || to >= this.items().length) return;
    const { label } = this.items()[from];
    keepFocus(this.injector);
    this.items.set(arrayMove(this.items(), from, to));
    this.said.set(fill(this.l().moved, { name: label, position: to + 1, total: this.items().length }));
  }
  protected onDragStart({ operation: { source } }: DragStartEvent) {
    this.draft.set(this.items());
    this.said.set(this.say(this.l().picked, source?.id));
  }
  protected onDragOver(event: DragOverEvent) {
    // The rows follow `draft`; without this, dnd-kit would move the elements itself.
    event.preventDefault();
    const { source, target } = event.operation;
    if (!source || !target || source.id === target.id || this.at(target.id) < 0) return;
    keepFocus(this.injector);
    this.draft.set(arrayMove(this.shown(), this.at(source.id), this.at(target.id)));
    this.said.set(this.say(this.l().moved, source.id));
  }
  protected onDragEnd({ operation: { source }, canceled }: DragEndEvent) {
    const next = this.draft();
    if (canceled) this.draft.set(null);
    this.said.set(this.say(canceled ? this.l().cancelled : this.l().dropped, source?.id));
    if (!canceled && next?.some((item, i) => item.id !== this.items()[i]?.id)) this.items.set(next);
    this.draft.set(null);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly fill = fill;
  protected readonly arrowUpStrokeIcon = arrowUpStrokeIcon;
  protected readonly arrowDownStrokeIcon = arrowDownStrokeIcon;
  constructor() {
    super();
    inject(Drag).setup(() => ({
      plugins: dragPlugins(this.l().help),
      sensors: defaultSensors,
      modifiers: upAndDown,
      onStart: (event) => this.onDragStart(event),
      onOver: (event) => this.onDragOver(event),
      onEnd: (event) => this.onDragEnd(event),
    }));
  }
}
