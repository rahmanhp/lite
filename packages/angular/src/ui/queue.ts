import { Component, computed, ElementRef, inject, input, model, output, signal, viewChild } from "@angular/core";
import { arrowUpStrokeIcon, cancelStrokeIcon, pencilStrokeIcon } from "@liteds/icons-angular";
import { type DragEndEvent, type DragOverEvent, PointerSensor } from "@dnd-kit/dom";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Drag, sortable } from "@/lib/drag";
import { elementOf, hostElement, uid, watchDrawn } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { arrayMove, dragPlugins, upAndDown } from "./drag-utils";
import { IconButton } from "./icon-button";

const LABELS = {
  title: "Up next",
  count: (count: number) => (count === 1 ? "1 message waiting" : `${count} messages waiting`),
  move: (text: string) => `Move ${text}`,
  /** How to use the handle with a keyboard. */
  moveHint: "Use the up and down arrow keys to change the place.",
  moved: (place: number, count: number) => `Moved to ${place} of ${count}`,
  send: (text: string) => `Send ${text} now`,
  edit: (text: string) => `Edit ${text}`,
  remove: (text: string) => `Remove ${text}`,
};

export type QueueItem = {
  id: string;
  text: string;
  /** One line under the text, such as the files that go with it. */
  details?: Content;
};

@Component({
  selector: "[liteQueueRow]",
  imports: [Icon, IconButton, Render],
  host: { "[attr.data-queue-item]": "item().id", "[class]": "classes()" },
  template: `
    <button
      #handle
      type="button"
      data-action="move"
      [attr.aria-label]="labels().move(item().text)"
      [attr.aria-describedby]="hint()"
      (keydown)="onButtonKeydown($event)"
      [class]="
        cn(
          'flex size-8 shrink-0 touch-none items-center justify-center rounded-md text-fg-muted transition-colors hover:text-fg',
          dragging() ? 'cursor-grabbing' : 'cursor-grab'
        )
      "
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" class="size-4">
        @for (y of [4, 8, 12]; track y) {
          @for (x of [6, 10]; track x) {
            <circle [attr.cx]="x" [attr.cy]="y" r="1"></circle>
          }
        }
      </svg>
    </button>
    <span class="flex min-w-0 flex-1 flex-col">
      <span [attr.title]="item().text" class="line-clamp-2 text-small text-fg">{{ item().text }}</span>
      @if (item().details) {
        <span class="truncate text-caption text-fg-muted">
          <ng-container *liteRender="item().details; let text">{{ text }}</ng-container>
        </span>
      }
    </span>
    <span class="flex shrink-0 items-center text-fg-muted">
      @if (onSendNow()) {
        <button liteIconButton size="sm" [aria-label]="labels().send(item().text)" (click)="onSendNow()?.()">
          <svg [liteIcon]="arrowUpStrokeIcon"></svg>
        </button>
      }
      @if (onEdit()) {
        <button liteIconButton size="sm" [aria-label]="labels().edit(item().text)" (click)="onEdit()?.()">
          <svg [liteIcon]="pencilStrokeIcon"></svg>
        </button>
      }
      <button liteIconButton size="sm" data-action="remove" [aria-label]="labels().remove(item().text)" (click)="onRemove()?.()">
        <svg [liteIcon]="cancelStrokeIcon"></svg>
      </button>
    </span>
  `,
})
class Row {
  readonly item = input.required<QueueItem>();
  readonly labels = input.required<typeof LABELS>();
  readonly hint = input.required<string>();
  readonly onRemove = input.required<() => void>();
  readonly onSendNow = input<(() => void) | undefined>();
  readonly onEdit = input<(() => void) | undefined>();
  readonly move = output<-1 | 1>();
  readonly index = input.required<number>();
  private readonly handleRef = viewChild<unknown, ElementRef<HTMLElement>>("handle", { read: ElementRef });
  private readonly handle = elementOf(this.handleRef);
  protected readonly dragging = sortable(() => ({ id: this.item().id, index: this.index() }), hostElement(), this.handle);
  protected readonly classes = computed(() =>
    cn(
      "relative flex items-center gap-2 rounded-md bg-bg py-1 pr-1 pl-1 transition-shadow",
      this.dragging() ? "z-10 shadow-lg ring-1 ring-line" : "hover:bg-surface",
    ),
  );
  protected onButtonKeydown(event: KeyboardEvent) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    this.move.emit(event.key === "ArrowUp" ? -1 : 1);
  }
  protected readonly cn = cn;
  protected readonly arrowUpStrokeIcon = arrowUpStrokeIcon;
  protected readonly pencilStrokeIcon = pencilStrokeIcon;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
}

/**
 * Messages people wrote while the assistant was busy, in the order they will be sent. Drag the handle, or use the arrow
 * keys on it, to change the order. Sits above Prompt Input and goes away when it is empty.
 */
@Component({
  selector: "lite-queue",
  providers: [Drag],
  host: { style: "display: contents", "[attr.title]": "null" },
  imports: [Row],
  template: `
    @let onSendNow = this.onSendNow();
    @let onEdit = this.onEdit();
    @if (!(items().length === 0)) {
      <section
        data-slot="queue"
        [attr.aria-label]="title() ?? l().title"
        [class]="cn('w-full rounded-lg border border-line bg-bg p-1.5 text-left', userClass())"
      >
        <header class="flex items-center justify-between gap-3 px-2 pt-1 pb-1.5 text-caption">
          <span class="font-medium text-fg">{{ title() ?? l().title }}</span>
          <span role="status" class="text-fg-muted">{{ l().count(items().length) }}</span>
        </header>
        <ul role="list" class="flex flex-col">
          @for (item of shown(); track item.id; let i = $index) {
            <li
              liteQueueRow
              animate.enter="animate-message-in"
              animate.leave="animate-fade-out"
              [item]="item"
              [index]="i"
              [labels]="l()"
              [hint]="hint"
              (move)="move(i, $event)"
              [onRemove]="() => remove(i)"
              [onSendNow]="onSendNow ? () => onSendNow(item) : undefined"
              [onEdit]="onEdit ? () => onEdit(item) : undefined"
            ></li>
          }
        </ul>
        <span [attr.id]="hint" hidden>{{ l().moveHint }}</span>
        <span role="status" class="sr-only">{{ news() }}</span>
      </section>
    }
  `,
})
export class Queue {
  readonly title = input<string>();
  /** In the order they are sent. Renders nothing when it is empty. */
  readonly items = model.required<QueueItem[]>();
  /** Shows Send now when set. It stops the current reply and sends this one. */
  readonly onSendNow = input<((item: QueueItem) => void) | undefined>();
  /** Shows Edit when set. Put the text back in Prompt Input. */
  readonly onEdit = input<((item: QueueItem) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly root = hostElement<HTMLElement>();
  protected readonly hint = uid();
  private focus: { id: string; action: string } | null = null;
  protected readonly news = signal("");
  /** The order while a row is held; the parent hears about it at the drop. */
  private readonly draft = signal<QueueItem[] | null>(null);
  protected readonly shown = computed(() => this.draft() ?? this.items());
  private onDragOver(event: DragOverEvent) {
    // The rows follow `draft`; without this, dnd-kit would move the elements itself.
    event.preventDefault();
    const { source, target } = event.operation;
    const [from, to] = [source, target].map((one) => this.shown().findIndex((item) => item.id === one?.id));
    if (from >= 0 && to >= 0 && from !== to) this.draft.set(arrayMove(this.shown(), from, to));
  }
  private onDragEnd({ canceled }: DragEndEvent) {
    const next = this.draft();
    if (!canceled && next) this.items.set(next);
    this.draft.set(null);
  }
  protected move(index: number, by: -1 | 1) {
    const to = index + by;
    if (to < 0 || to >= this.items().length) return;
    const next = [...this.items()];
    [next[index], next[to]] = [next[to], next[index]];
    this.focus = { id: this.items()[index].id, action: "move" };
    this.news.set(this.l().moved(to + 1, this.items().length));
    this.items.set(next);
  }
  protected remove(index: number) {
    const next = this.items().filter((_, i) => i !== index);
    const neighbor = next[Math.min(index, next.length - 1)];
    if (neighbor) this.focus = { id: neighbor.id, action: "remove" };
    this.items.set(next);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  constructor() {
    inject(Drag).setup(() => ({
      plugins: dragPlugins(this.l().moveHint),
      sensors: [PointerSensor],
      modifiers: upAndDown,
      onStart: () => undefined,
      onOver: (event) => this.onDragOver(event),
      onEnd: (event) => this.onDragEnd(event),
    }));
    // A moved row keeps the focus on its handle; after Remove it goes to the row that took the place.
    watchDrawn(
      () => this.items(),
      () => {
        if (!this.focus) return;
        const { id, action } = this.focus;
        this.focus = null;
        this.root?.querySelector<HTMLElement>(`[data-queue-item="${CSS.escape(id)}"] [data-action=${action}]`)?.focus();
      },
    );
  }
}
