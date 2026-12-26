import { NgTemplateOutlet } from "@angular/common";
import { booleanAttribute, Component, computed, DestroyRef, inject, input, numberAttribute, output, signal } from "@angular/core";
import { checkStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render, useText } from "@/lib/render";

const LABELS = {
  /** After a press that was too short. */
  hint: "Keep holding",
  /** After a press from a screen reader or voice control, which can't hold. */
  again: "Press again to confirm",
  done: "Done",
};

const SIZES = {
  sm: "h-8 px-3 text-small [&_svg]:size-4",
  md: "h-9 px-4 text-small [&_svg]:size-4",
  lg: "h-11 px-5 text-body [&_svg]:size-5",
};

const TONES = {
  danger: ["bg-danger-subtle text-danger", "bg-danger-solid text-primary-fg"],
  primary: ["bg-primary-subtle text-link", "bg-primary text-primary-fg"],
};

/** How long a hint or "Done" stays, in milliseconds. */
const STAY = 2000;

const face = "flex items-center justify-center gap-2 whitespace-nowrap";

/**
 * A button that needs a long press, for something that can't be undone. It fills while people hold it and empties when
 * they let go early. Space and Enter can be held as well; a press from a screen reader asks for a second one.
 */
@Component({
  selector: "lite-hold-to-confirm",
  imports: [Attrs, Icon, NgTemplateOutlet, Render],
  host: { style: "display: contents" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    <button
      type="button"
      data-slot="hold-to-confirm"
      [attr.data-state]="state()"
      [attr.disabled]="disabled() ? '' : null"
      (pointerdown)="$event.button === 0 ? start() : null"
      (pointerup)="stop()"
      (pointerleave)="stop()"
      (pointercancel)="stop()"
      (contextmenu)="$event.preventDefault()"
      (keydown)="onButtonKeydown($event)"
      (keyup)="onButtonKeyup($event)"
      (blur)="stop()"
      (click)="onButtonClick($event)"
      [class]="
        cn(
          'relative inline-grid shrink-0 cursor-pointer touch-manipulation overflow-hidden rounded-md font-medium transition-transform duration-(--duration-fast) select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
          state() === 'holding' && 'scale-[0.98]',
          quietFilled()[0],
          SIZES[size()],
          userClass()
        )
      "
      [liteAttrs]="this"
    >
      <span [class]="cn(face, 'col-start-1 row-start-1')">
        @if (state() === "done") {
          <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in"></svg>
        } @else {
          <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
        }
        @if (text()) {
          {{ text() }}
        } @else {
          <ng-container [ngTemplateOutlet]="children" />
        }
      </span>
      <!-- The same words in the other color, uncovered from left to right while the button is held. -->
      <span
        aria-hidden="true"
        [style]="{
          clipPath: state() === 'holding' || state() === 'done' ? 'inset(0)' : 'inset(0 100% 0 0)',
          transition: 'clip-path ' + (state() === 'holding' ? duration() + 'ms linear' : '200ms ease-out'),
        }"
        [class]="cn(face, 'absolute inset-0', quietFilled()[1])"
      >
        @if (state() === "done") {
          <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in"></svg>
        } @else {
          <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
        }
        @if (text()) {
          {{ text() }}
        } @else {
          {{ words(children) }}
        }
      </span>
    </button>
    <span role="status" class="sr-only">{{ text() }}</span>
  `,
})
export class HoldToConfirm extends InnerAttrs {
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly words = useText();
  readonly icon = input<Content>();
  /** How long to hold, in milliseconds. */
  readonly duration = input(1200, { transform: numberAttribute });
  readonly tone = input<"danger" | "primary">("danger");
  readonly size = input<"sm" | "md" | "lg">("md");
  readonly labels = input<Partial<typeof LABELS>>();
  readonly confirm = output<void>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly state = signal<"idle" | "holding" | "hint" | "again" | "done">("idle");
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected settle(next: "hint" | "again" | "done") {
    clearTimeout(this.timer);
    this.state.set(next);
    this.timer = setTimeout(() => this.state.set("idle"), next === "again" ? STAY * 2 : STAY);
  }
  protected readonly confirmNow = () => {
    this.settle("done");
    this.confirm.emit();
  };
  protected start() {
    if (this.disabled() || this.state() === "holding" || this.state() === "done") return;
    clearTimeout(this.timer);
    this.state.set("holding");
    this.timer = setTimeout(this.confirmNow, this.duration());
  }
  protected stop() {
    if (this.state() === "holding") this.settle("hint");
  }
  protected readonly quietFilled = computed(() => TONES[this.tone()]);
  /** The words of a state; without them the button shows its own. */
  protected readonly text = computed(
    () => ({ idle: "", holding: "", hint: this.l().hint, again: this.l().again, done: this.l().done })[this.state()],
  );
  protected onButtonKeydown(event: KeyboardEvent) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) this.start();
  }
  protected onButtonKeyup(event: KeyboardEvent) {
    if (event.key === " ") event.preventDefault();
    this.stop();
  }
  protected onButtonClick(event: MouseEvent) {
    // `detail` is 0 for a press without a mouse, a finger or a key.
    if (event.detail !== 0 || this.state() === "done") return;
    if (this.state() === "again") this.confirmNow();
    else this.settle("again");
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly SIZES = SIZES;
  protected readonly face = face;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }
}
