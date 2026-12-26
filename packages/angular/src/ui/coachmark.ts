import { afterRenderEffect, Component, computed, inject, input, model, output, signal } from "@angular/core";
import { cancelStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Body, Portal } from "@/lib/overlay";
import { uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";
import { iconButtonVariants } from "./icon-button";
import { fill } from "./input-utils";
import { floatingPanel } from "./overlay-styles";
import { Popover, PopoverAnchor, PopoverArrow, PopoverClose, PopoverPanel } from "./popover";

const LABELS = {
  back: "Back",
  next: "Next",
  done: "Done",
  skip: "Skip the tour",
  progress: "{step} of {total}",
};

export type CoachmarkStep = {
  /** The element to point at: a CSS selector such as "#new-project". */
  target: string;
  title: string;
  description: Content;
  side?: "bottom" | "left" | "right" | "top" | undefined;
};

type Box = { top: number; left: number; width: number; height: number };

/** The space between the element and the edge of its light, in pixels. */
const GAP = 6;

@Component({
  selector: "lite-coachmark-tour",
  imports: [Body, Button, Icon, PopoverAnchor, PopoverArrow, PopoverClose, PopoverPanel, Portal, Render],
  host: { style: "display: contents" },
  hostDirectives: [{ directive: Popover, inputs: ["modal"], outputs: ["openChange"] }],
  template: `
    @if (box(); as box) {
      <!-- The scrim is the shadow of the lit box, so the element itself stays as it is. -->
      <div
        *liteBody
        litePopoverAnchor
        data-slot="coachmark-light"
        aria-hidden="true"
        [style]="{
          top: box.top - GAP + 'px',
          left: box.left - GAP + 'px',
          width: box.width + GAP * 2 + 'px',
          height: box.height + GAP * 2 + 'px',
        }"
        class="pointer-events-none fixed z-50 animate-fade-in rounded-lg shadow-[0_0_0_200vmax_var(--color-material-scrim)] outline-2 outline-ring transition-[top,left,width,height] duration-(--duration-slow) ease-out"
      ></div>

      <!-- Leaving the tour is a choice: a press next to the card does not end it. -->
      <div
        *litePortal
        litePopoverPanel
        data-slot="coachmark"
        [aria-labelledby]="titleId"
        [aria-describedby]="textId"
        [side]="current().side ?? 'bottom'"
        [sideOffset]="12"
        [collisionPadding]="16"
        (pointerDownOutside)="$event.preventDefault()"
        (openAutoFocus)="onPopoverContentOpenAutoFocus($event)"
        (closeAutoFocus)="onPopoverContentCloseAutoFocus($event)"
        [class]="cn(floatingPanel, 'flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-4 p-4 shadow-lg', userClass())"
      >
        <div aria-live="polite" class="flex flex-col gap-1 pr-8">
          <p [attr.id]="titleId" class="text-body font-medium text-fg">{{ current().title }}</p>
          <div [attr.id]="textId" class="text-small text-fg-muted">
            <ng-container *liteRender="current().description; let text">{{ text }}</ng-container>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="flex-1 text-caption text-fg-muted tabular-nums">{{
            fill(l().progress, { step: at() + 1, total: steps().length })
          }}</span>
          @if (at() > 0) {
            <button liteButton variant="ghost" size="sm" (click)="go(at() - 1)">{{ l().back }}</button>
          }
          <button liteButton data-coachmark-next="" size="sm" (click)="onButtonClick()">{{ last() ? l().done : l().next }}</button>
        </div>
        <button
          litePopoverClose
          [aria-label]="l().skip"
          [class]="cn(iconButtonVariants({ variant: 'ghost', size: 'sm' }), 'absolute top-2.5 right-2.5 text-fg-muted')"
        >
          <svg [liteIcon]="cancelStrokeIcon"></svg>
        </button>
        <svg litePopoverArrow class="fill-bg stroke-line"></svg>
      </div>
    }
  `,
})
class Tour {
  protected readonly popover = inject(Popover);
  readonly steps = input.required<readonly CoachmarkStep[]>();
  /** The step to show, from 0. */
  readonly step = model<number>();
  readonly labels = input<Partial<typeof LABELS>>();
  /** Called only when people reach the end. */
  readonly complete = output<void>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly inner = signal(0);
  protected readonly at = computed(() => Math.min(this.step() ?? this.inner(), this.steps().length - 1));
  protected readonly current = computed(() => this.steps()[this.at()]);
  protected readonly box = signal<Box | null>(null);
  private opener: HTMLElement | null = null;
  protected readonly titleId = uid();
  protected readonly textId = uid();
  protected readonly last = computed(() => this.at() === this.steps().length - 1);
  protected go(next: number) {
    this.inner.set(next);
    this.step.set(next);
  }
  protected onPopoverContentOpenAutoFocus(event: Event) {
    this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    event.preventDefault();
    (event.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-coachmark-next]")?.focus();
  }
  protected onPopoverContentCloseAutoFocus(event: Event) {
    event.preventDefault();
    this.opener?.focus();
  }
  protected onButtonClick() {
    if (!this.last()) return this.go(this.at() + 1);
    this.complete.emit();
    this.popover.setOpen(false);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly GAP = GAP;
  protected readonly cn = cn;
  protected readonly floatingPanel = floatingPanel;
  protected readonly fill = fill;
  protected readonly iconButtonVariants = iconButtonVariants;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  constructor() {
    this.popover.open.set(true);
    afterRenderEffect((onCleanup) => {
      const target = document.querySelector(this.current().target);
      if (!target) return;
      target.scrollIntoView?.({ block: "center", inline: "nearest" });
      let frame = 0;
      const measure = () => {
        const { top, left, width, height } = target.getBoundingClientRect();
        const box = this.box();
        if (!box || box.top !== top || box.left !== left || box.width !== width || box.height !== height) {
          this.box.set({ top, left, width, height });
        }
        frame = requestAnimationFrame(measure);
      };
      frame = requestAnimationFrame(measure);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
}

/**
 * A short tour of a page: the page goes dark, one element stays lit, and a card next to it says what it is for. The page
 * scrolls to each element by itself.
 */
@Component({
  selector: "lite-coachmark",
  imports: [Tour],
  host: { style: "display: contents" },
  template: `
    <!-- A closed tour is not on the page at all, so each start begins at the first step. -->
    @if (open() && steps().length > 0) {
      <lite-coachmark-tour
        [steps]="steps()"
        [step]="step()"
        [labels]="labels()"
        modal
        [class]="userClass()"
        (openChange)="$event ? null : open.set(false)"
        (stepChange)="step.set($event)"
        (complete)="complete.emit()"
      ></lite-coachmark-tour>
    }
  `,
})
export class Coachmark {
  readonly steps = input.required<readonly CoachmarkStep[]>();
  /** `update:open` comes with `false` when people finish the tour or leave it. */
  readonly open = model(false);
  /** The step to show, from 0. */
  readonly step = model<number>();
  readonly labels = input<Partial<typeof LABELS>>();
  /** Only when people reach the end. */
  readonly complete = output<void>();
  readonly userClass = input("", { alias: "class" });
}
