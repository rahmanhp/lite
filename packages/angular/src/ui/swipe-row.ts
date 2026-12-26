import { booleanAttribute, Component, computed, input, output, signal } from "@angular/core";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";

export type SwipeRowAction = {
  label: string;
  icon: Content;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  onSelect: () => void;
};

const TONES = {
  neutral: "bg-muted text-fg",
  primary: "bg-primary text-primary-fg",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-solid text-primary-fg",
};

/** The width of one action, in pixels. */
const ACTION = 76;

/** How much of the row a full swipe has to cross. */
const FULL = 0.6;

/** The buttons behind one side of the row. */
@Component({
  selector: "lite-swipe-row-swipe-actions",
  imports: [Render],
  host: { style: "display: contents" },
  template: `
    @if (actions().length > 0) {
      <div
        [attr.data-side]="side()"
        [style]="{ width: Math.max(shown(), room()) + 'px' }"
        [class]="
          cn(
            'absolute inset-y-0 flex',
            side() === 'leading' ? 'left-0' : 'right-0',
            shown() === 0 && !dragging() && 'opacity-0 focus-within:opacity-100'
          )
        "
        (focusin)="$any($event.target).matches(':focus-visible') ? reveal.emit() : null"
      >
        <!-- On a full swipe the outer action takes all the room, to say what letting go does. -->
        @for (action of actions(); track action.label; let i = $index) {
          <button
            type="button"
            [class]="
              cn(
                'flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden text-caption font-medium whitespace-nowrap transition-[flex-grow] duration-(--duration-normal) focus-visible:-outline-offset-4 [&_svg]:size-5',
                full() && i !== (side() === 'leading' ? 0 : actions().length - 1) ? 'grow-0 basis-0' : 'grow basis-0',
                TONES[action.tone ?? 'neutral']
              )
            "
            (click)="run(action)"
          >
            <span aria-hidden="true">
              <ng-container *liteRender="action.icon; let text">{{ text }}</ng-container> </span
            >{{ action.label }}
          </button>
        }
      </div>
    }
  `,
})
class SwipeActions {
  readonly side = input.required<"leading" | "trailing">();
  readonly actions = input.required<readonly SwipeRowAction[]>();
  /** How many pixels of this side are in view. */
  readonly shown = input.required<number>();
  readonly room = input.required<number>();
  readonly full = input(false, { transform: booleanAttribute });
  readonly dragging = input(false, { transform: booleanAttribute });
  readonly reveal = output<void>();
  readonly closed = output<void>();
  protected run(action: SwipeRowAction) {
    this.closed.emit();
    action.onSelect();
  }
  protected readonly Math = Math;
  protected readonly cn = cn;
  protected readonly TONES = TONES;
}

/**
 * A row of a list with actions behind it: swipe to the side to see them, swipe all the way to run the outer one. The
 * actions are real buttons, so Tab reaches them and opens the row by itself.
 */
@Component({
  selector: "[liteSwipeRow]",
  imports: [SwipeActions],
  host: {
    "data-slot": "swipe-row",
    "[class]": "classes()",
    "(focusout)": "!$any($event.currentTarget).contains($any($event.relatedTarget)) ? x.set(0) : null",
    "(keydown)": "$event.key === 'Escape' ? x.set(0) : null",
  },
  template: `
    <lite-swipe-row-swipe-actions
      side="leading"
      [actions]="leading()"
      [shown]="Math.max(0, x())"
      [room]="room().left"
      [full]="full()"
      [dragging]="dragging()"
      (reveal)="x.set(room().left)"
      (closed)="x.set(0)"
    ></lite-swipe-row-swipe-actions>
    <!-- A swipe is not a press on what is in the row, and a press on an open row only closes it. -->
    <div
      data-slot="swipe-row-content"
      [style]="{ transform: x() ? 'translateX(' + x() + 'px)' : undefined }"
      (pointerdown)="onDivPointerdown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp()"
      (pointercancel)="onPointerUp()"
      (click)="onDivClickCapture($event)"
      (dragstart)="$event.preventDefault()"
      [class]="cn('relative z-10 touch-pan-y bg-bg select-none', !dragging() && 'transition-transform duration-(--duration-slow) ease-out')"
    >
      <ng-content />
    </div>
    <lite-swipe-row-swipe-actions
      side="trailing"
      [actions]="trailing()"
      [shown]="Math.max(0, -x())"
      [room]="room().right"
      [full]="full()"
      [dragging]="dragging()"
      (reveal)="x.set(-room().right)"
      (closed)="x.set(0)"
    ></lite-swipe-row-swipe-actions>
  `,
})
export class SwipeRow {
  /** Shown when the row goes to the right. */
  readonly leading = input<readonly SwipeRowAction[]>([]);
  /** Shown when the row goes to the left. The last one runs on a full swipe. */
  readonly trailing = input<readonly SwipeRowAction[]>([]);
  /** Whether a long swipe runs the outer action at once. */
  readonly fullSwipe = input(true, { transform: booleanAttribute });
  private readonly root = hostElement<HTMLDivElement>();
  protected readonly x = signal(0);
  protected readonly dragging = signal(false);
  /** Far enough that letting go runs the outer action. */
  protected readonly full = signal(false);
  private press: { x: number; y: number; from: number; moved: boolean } | null = null;
  private moved = false;
  protected readonly room = computed(() => ({ left: this.leading().length * ACTION, right: this.trailing().length * ACTION }));
  protected width() {
    return this.root?.offsetWidth ?? 1;
  }
  protected isFull(at: number) {
    return (
      this.fullSwipe() &&
      (at > 0 ? this.room().left : this.room().right) > 0 &&
      Math.abs(at) > Math.max(this.width() * FULL, (at > 0 ? this.room().left : this.room().right) + 24)
    );
  }
  protected onPointerMove(event: PointerEvent) {
    const start = this.press;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (!start.moved) {
      if (Math.abs(dx) < 8) return;
      // A finger that goes down the page scrolls it.
      if (Math.abs(event.clientY - start.y) > Math.abs(dx)) {
        this.press = null;
        return;
      }
      start.moved = true;
      this.moved = true;
      (event.currentTarget as HTMLDivElement).setPointerCapture?.(event.pointerId);
      this.dragging.set(true);
    }
    let next = start.from + dx;
    if ((next > 0 && !this.leading().length) || (next < 0 && !this.trailing().length)) next *= 0.15;
    else if (!this.fullSwipe()) next = Math.max(-this.room().right - 16, Math.min(this.room().left + 16, next));
    this.x.set(next);
    this.full.set(this.isFull(next));
  }
  protected onPointerUp() {
    const start = this.press;
    this.press = null;
    if (!start?.moved) return;
    this.dragging.set(false);
    const run = this.full();
    this.full.set(false);
    if (run) {
      const action = this.x() > 0 ? this.leading()[0] : this.trailing()[this.trailing().length - 1];
      this.x.set(0);
      action?.onSelect();
      return;
    }
    this.x.set(
      this.x() > this.room().left / 2 && this.room().left
        ? this.room().left
        : this.x() < -this.room().right / 2 && this.room().right
          ? -this.room().right
          : 0,
    );
  }
  protected onDivPointerdown(event: PointerEvent) {
    if (event.button !== 0) return;
    this.moved = false;
    this.press = { x: event.clientX, y: event.clientY, from: this.x(), moved: false };
  }
  protected onDivClickCapture(event: MouseEvent) {
    if (!this.moved && this.x() === 0) return;
    event.preventDefault();
    event.stopPropagation();
    if (!this.moved) this.x.set(0);
    this.moved = false;
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative w-full overflow-hidden bg-bg text-left", this.userClass()));
  protected readonly Math = Math;
  protected readonly cn = cn;
}
