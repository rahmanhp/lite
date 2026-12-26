import { booleanAttribute, Component, computed, input, signal } from "@angular/core";
import { arrowRightStrokeIcon, checkStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { Spinner } from "./spinner";

const LABELS = { loading: "Working on it", done: "Done" };

/** The handle and the space around it, in pixels. */
const HANDLE = 46;

const PAD = 4;

/** How much of the way counts as all of it. */
const ENOUGH = 0.9;

/**
 * A handle that people pull across to say yes, for a payment or an order on a phone. A light press only nudges it, so
 * nothing happens by accident. With a keyboard or a screen reader the handle is a button.
 */
@Component({
  selector: "[liteSwipeToConfirm]",
  imports: [Icon, Render, Spinner],
  host: { "data-slot": "swipe-to-confirm", "[attr.data-state]": "state()", "[class]": "classes()" },
  template: `
    <span
      aria-hidden="true"
      [class]="
        cn(
          'absolute inset-0 flex items-center justify-center pr-6 pl-16 text-center text-small font-medium text-fg-muted transition-opacity',
          idle() && !dragging() && x() === 0 && 'animate-shimmer bg-shimmer'
        )
      "
      [style]="{ opacity: ended() ? 0 : dragging() ? 1 - Math.min(1, share() / 0.6) : 1 }"
      >{{ label() }}</span
    >
    <!-- The trail behind the handle. -->
    <span
      aria-hidden="true"
      [style]="{ width: ended() ? '100%' : x() + HANDLE + PAD * 2 + 'px' }"
      [class]="
        cn(
          'absolute inset-y-0 left-0 flex items-center justify-center rounded-full text-small font-medium',
          !dragging() && 'transition-[width,background-color] duration-(--duration-slow) ease-out',
          state() === 'done' ? 'bg-success-subtle text-success' : 'bg-primary-subtle text-link',
          !ended() && x() === 0 && 'opacity-0'
        )
      "
    >
      @if (ended()) {
        <span class="animate-fade-in">{{ state() === "done" ? l().done : l().loading }}</span>
      }
    </span>
    <button
      type="button"
      [attr.aria-label]="label()"
      [attr.disabled]="disabled() ? '' : null"
      [attr.aria-disabled]="ended() || undefined"
      (pointerdown)="onButtonPointerdown($event)"
      (pointermove)="onButtonPointermove($event)"
      (pointerup)="onPointerUp()"
      (pointercancel)="onPointerUp()"
      (click)="onButtonClick($event)"
      (animationend)="nudge.set(false)"
      [style]="{ left: PAD + x() + 'px' }"
      [class]="
        cn(
          'absolute top-1 flex size-11.5 cursor-grab touch-none items-center justify-center rounded-full text-primary-fg shadow-sm active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5',
          !dragging() && 'transition-[left,background-color] duration-(--duration-spring-snappy) ease-spring-snappy',
          state() === 'done' ? 'bg-success text-bg' : 'bg-primary',
          ended() && 'cursor-default active:cursor-default',
          nudge() && 'animate-shake'
        )
      "
    >
      @if (state() === "loading") {
        <svg liteSpinner [size]="20"></svg>
      } @else if (state() === "done") {
        <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in"></svg>
      } @else {
        @if (icon()) {
          <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
        } @else {
          <svg [liteIcon]="arrowRightStrokeIcon"></svg>
        }
      }
    </button>
    <span role="status" class="sr-only">{{ state() === "done" ? l().done : state() === "loading" ? l().loading : "" }}</span>
  `,
})
export class SwipeToConfirm {
  /** What the swipe does, such as "Swipe to pay $24.00". */
  readonly label = input.required<string>();
  /** Return a promise to show a spinner until it settles. When it fails, the handle goes back. */
  readonly onConfirm = input.required<() => void | Promise<unknown>>();
  /** The icon on the handle. */
  readonly icon = input<Content>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly track = hostElement<HTMLDivElement>();
  private from: number | null = null;
  protected readonly x = signal(0);
  /** How much of the way is done, from 0 to 1. */
  protected readonly share = signal(0);
  protected readonly dragging = signal(false);
  protected readonly state = signal<"idle" | "loading" | "done">("idle");
  protected readonly nudge = signal(false);
  protected readonly idle = computed(() => this.state() === "idle" && !this.disabled());
  protected way() {
    return Math.max(1, (this.track?.clientWidth ?? 0) - HANDLE - PAD * 2);
  }
  protected async confirm() {
    this.state.set("loading");
    try {
      await this.onConfirm()?.();
      this.state.set("done");
    } catch {
      this.state.set("idle");
      this.x.set(0);
    }
  }
  protected onPointerUp() {
    if (this.from === null) return;
    this.from = null;
    this.dragging.set(false);
    const far = this.share() >= ENOUGH;
    this.share.set(0);
    if (far) {
      this.x.set(this.way());
      void this.confirm();
    } else {
      this.nudge.set(this.x() < 4);
      this.x.set(0);
    }
  }
  protected readonly ended = computed(() => this.state() !== "idle");
  protected onButtonPointerdown(event: PointerEvent) {
    if (!this.idle() || event.button !== 0) return;
    (event.currentTarget as HTMLButtonElement).setPointerCapture?.(event.pointerId);
    this.from = event.clientX;
    this.nudge.set(false);
    this.dragging.set(true);
  }
  protected onButtonPointermove(event: PointerEvent) {
    if (this.from === null) return;
    const next = Math.max(0, Math.min(this.way(), event.clientX - this.from));
    this.x.set(next);
    this.share.set(next / this.way());
  }
  protected onButtonClick(event: MouseEvent) {
    // A press from a keyboard or a screen reader has no `detail`; one from a finger or mouse only nudges.
    if (event.detail !== 0 || !this.idle()) return;
    this.x.set(this.way());
    void this.confirm();
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("relative h-14 w-full max-w-90 overflow-hidden rounded-full border border-line bg-muted select-none", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly HANDLE = HANDLE;
  protected readonly PAD = PAD;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly arrowRightStrokeIcon = arrowRightStrokeIcon;
}
