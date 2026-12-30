import { Component, computed, input, output, signal } from "@angular/core";
import { arrowCounterClockwiseStrokeIcon, cancelStrokeIcon, heartStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";

const LABELS = {
  left: "No",
  right: "Yes",
  undo: "Undo",
  remaining: "{count} left",
  done: "That was the last one",
  chose: "{name}: {choice}",
};

export type SwipeSide = "left" | "right";

export type SwipeCard = {
  id: string;
  /** The name, read out with the choice. */
  label: string;
  content: Content;
};

/** How far a card goes before it counts, in pixels. */
const FAR = 96;

/** One card at a time, thrown left or right to decide. The buttons and the arrow keys do the same. */
@Component({
  selector: "[liteSwipeDeck]",
  imports: [Icon, IconButton, Render],
  host: { "data-slot": "swipe-deck", "[class]": "classes()" },
  template: `
    <div
      role="group"
      [attr.aria-label]="top()?.label ?? l().done"
      [attr.aria-describedby]="id + '-left'"
      tabindex="0"
      (keydown)="onDivKeydown($event)"
      class="relative aspect-[4/5] w-full rounded-xl"
    >
      @if (!top()) {
        <div
          class="absolute inset-0 flex animate-fade-in items-center justify-center rounded-xl border border-dashed border-line-strong p-6 text-center text-small text-fg-muted"
        >
          @if (empty()) {
            <ng-container *liteRender="empty(); let text">{{ text }}</ng-container>
          } @else {
            {{ l().done }}
          }
        </div>
      }
      @for (card of drawn(); track card.id) {
        <div
          [attr.aria-hidden]="!(left().indexOf(card) === 0)"
          [attr.inert]="!(left().indexOf(card) === 0) ? '' : null"
          (pointerdown)="left().indexOf(card) === 0 ? onPointerDown($event) : null"
          (pointermove)="left().indexOf(card) === 0 ? onPointerMove($event) : null"
          (pointerup)="onPointerUp()"
          (pointercancel)="drag.set(null)"
          [style]="{
            zIndex: left().indexOf(card) < 0 ? 4 : 3 - left().indexOf(card),
            transform:
              left().indexOf(card) < 0
                ? 'translateX(' +
                  (leaving()?.side === 'right' ? 140 : -140) +
                  '%) rotate(' +
                  (leaving()?.side === 'right' ? 16 : -16) +
                  'deg)'
                : left().indexOf(card) === 0
                  ? 'translateX(' + x() + 'px) rotate(' + x() / 18 + 'deg)'
                  : 'translateY(' + left().indexOf(card) * 10 + 'px) scale(' + (1 - left().indexOf(card) * 0.04) + ')',
          }"
          [class]="
            cn(
              'absolute inset-0 overflow-hidden rounded-xl border border-line bg-bg text-left shadow-md select-none [&_img]:pointer-events-none',
              left().indexOf(card) < 0 && 'pointer-events-none opacity-0',
              left().indexOf(card) === 0 && 'cursor-grab touch-pan-y active:cursor-grabbing',
              !(left().indexOf(card) === 0 && drag()) && 'transition-[transform,opacity] duration-(--duration-slower) ease-out'
            )
          "
        >
          <ng-container *liteRender="card.content; let text">{{ text }}</ng-container>
          @if (left().indexOf(card) === 0 && x() !== 0) {
            <span
              aria-hidden="true"
              [style]="{ opacity: sure() }"
              [class]="
                cn(
                  'absolute top-4 rounded-md px-3 py-1 text-small font-semibold',
                  x() > 0 ? 'left-4 bg-success-subtle text-success' : 'right-4 bg-danger-subtle text-danger'
                )
              "
              >{{ x() > 0 ? l().right : l().left }}</span
            >
          }
        </div>
      }
    </div>
    <div class="flex items-center justify-center gap-4 pt-2">
      <button
        liteIconButton
        variant="secondary"
        size="lg"
        [aria-label]="l().left"
        [aria-disabled]="!top()"
        (click)="swipeNow('left')"
        class="rounded-full text-danger"
      >
        @if (leftIcon()) {
          <ng-container *liteRender="leftIcon(); let text">{{ text }}</ng-container>
        } @else {
          <svg [liteIcon]="cancelStrokeIcon"></svg>
        }
      </button>
      <button
        liteIconButton
        variant="secondary"
        size="md"
        [aria-label]="l().undo"
        [aria-disabled]="gone().length === 0"
        (click)="gone().length > 0 ? undoNow() : null"
        class="rounded-full"
      >
        <svg [liteIcon]="arrowCounterClockwiseStrokeIcon"></svg>
      </button>
      <button
        liteIconButton
        variant="secondary"
        size="lg"
        [aria-label]="l().right"
        [aria-disabled]="!top()"
        (click)="swipeNow('right')"
        class="rounded-full text-success"
      >
        @if (rightIcon()) {
          <ng-container *liteRender="rightIcon(); let text">{{ text }}</ng-container>
        } @else {
          <svg [liteIcon]="heartStrokeIcon"></svg>
        }
      </button>
    </div>
    <p [attr.id]="id + '-left'" class="text-center text-caption text-fg-muted tabular-nums">
      {{ fill(l().remaining, { count: left().length }) }}
    </p>
    <span role="status" class="sr-only">{{ said() }}</span>
  `,
})
export class SwipeDeck {
  readonly cards = input.required<SwipeCard[]>();
  /** Shown when all cards are gone. */
  readonly empty = input<Content>();
  readonly labels = input<Partial<typeof LABELS>>();
  readonly leftIcon = input<Content>();
  readonly rightIcon = input<Content>();
  readonly swipe = output<{ card: SwipeCard; side: SwipeSide }>();
  readonly undo = output<SwipeCard>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  protected readonly gone = signal<{ id: string; side: SwipeSide }[]>([]);
  protected readonly drag = signal<{ from: number; x: number } | null>(null);
  protected readonly said = signal("");
  private last = { x: 0, at: 0, speed: 0 };
  protected readonly left = computed(() => this.cards().filter((card) => !this.gone().some((item) => item.id === card.id)));
  protected readonly top = computed<SwipeCard | undefined>(() => this.left()[0]);
  protected readonly x = computed(() => this.drag()?.x ?? 0);
  protected swipeNow(side: SwipeSide) {
    const card = this.top();
    if (!card) return;
    const next = this.left()[1];
    this.gone.set([...this.gone(), { id: card.id, side }]);
    this.drag.set(null);
    this.said.set(`${fill(this.l().chose, { name: card.label, choice: this.l()[side] })}. ${next?.label ?? this.l().done}`);
    this.swipe.emit({ card, side });
  }
  protected undoNow() {
    const back = this.cards().find((card) => card.id === this.gone()[this.gone().length - 1]?.id);
    this.gone.set(this.gone().slice(0, -1));
    if (!back) return;
    this.said.set(back.label);
    this.undo.emit(back);
  }
  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || (event.target as HTMLElement).closest("a, button, input")) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.last = { x: event.clientX, at: event.timeStamp, speed: 0 };
    this.drag.set({ from: event.clientX, x: 0 });
  }
  protected onPointerMove(event: PointerEvent) {
    const drag = this.drag();
    if (!drag) return;
    const time = event.timeStamp - this.last.at;
    if (time > 0) this.last = { x: event.clientX, at: event.timeStamp, speed: (event.clientX - this.last.x) / time };
    this.drag.set({ ...drag, x: event.clientX - drag.from });
  }
  protected onPointerUp() {
    if (!this.drag()) return;
    // Far enough, or a quick flick in the same direction.
    const flick = Math.abs(this.last.speed) > 0.5 && Math.abs(this.x()) > 24 && Math.sign(this.last.speed) === Math.sign(this.x());
    if (Math.abs(this.x()) > FAR || flick) this.swipeNow(this.x() > 0 ? "right" : "left");
    else this.drag.set(null);
  }
  protected readonly sure = computed(() => Math.min(1, Math.abs(this.x()) / FAR));
  // The last card that left stays for its way out; the next two show behind the top one.
  protected readonly leaving = computed(() => this.gone()[this.gone().length - 1]);
  protected readonly drawn = computed(() => [...this.cards().filter((card) => card.id === this.leaving()?.id), ...this.left().slice(0, 3)]);
  protected onDivKeydown(event: KeyboardEvent) {
    if (event.target !== (event.currentTarget as HTMLDivElement)) return;
    if (event.key === "ArrowLeft") this.swipeNow("left");
    else if (event.key === "ArrowRight") this.swipeNow("right");
    else if (event.key === "Backspace" && this.gone().length > 0) this.undoNow();
    else return;
    event.preventDefault();
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full max-w-80 flex-col gap-4", this.userClass()));
  protected readonly cn = cn;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  protected readonly arrowCounterClockwiseStrokeIcon = arrowCounterClockwiseStrokeIcon;
  protected readonly heartStrokeIcon = heartStrokeIcon;
  protected readonly fill = fill;
}
