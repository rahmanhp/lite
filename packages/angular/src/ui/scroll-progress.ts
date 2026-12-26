import { afterRenderEffect, Component, computed, input, numberAttribute, signal } from "@angular/core";
import { arrowUpStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

const LABELS = { progress: "Reading progress", top: "Back to top" };

/**
 * How far the page, or the scroll area in `target`, is scrolled: from 0 to 1. A template ref that is still `null` waits
 * for its element; no target at all means the page.
 */
export function useScrollProgress(target?: () => HTMLElement | null | undefined) {
  const progress = signal(0);
  afterRenderEffect((onCleanup) => {
    const element = target?.();
    if (element === null) return;
    const area = element ?? document.documentElement;
    const from: HTMLElement | Window = element ?? window;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const room = area.scrollHeight - area.clientHeight;
        progress.set(room > 0 ? Math.max(0, Math.min(1, area.scrollTop / room)) : 0);
      });
    };
    measure();
    from.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    onCleanup(() => {
      cancelAnimationFrame(frame);
      from.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    });
  });
  return progress;
}

const RADIUS = 20;

const ROUND = 2 * Math.PI * RADIUS;

/** A thin line that grows while people read. It sticks to the top; use `className` for another place. */
@Component({
  selector: "[liteScrollProgress]",
  host: {
    "data-slot": "scroll-progress",
    role: "progressbar",
    "[attr.aria-label]": "ariaLabel() ?? (labels()?.progress ?? LABELS.progress)",
    "aria-valuemin": "0",
    "aria-valuemax": "100",
    "[attr.aria-valuenow]": "Math.round(progress() * 100)",
    "[class]": "classes()",
  },
  template: ` <div class="h-full origin-left bg-primary" [style]="{ transform: 'scaleX(' + progress() + ')' }"></div> `,
})
export class ScrollProgress {
  /** The area that scrolls. Leave it out for the page. */
  readonly target = input<HTMLElement | null>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly progress = useScrollProgress(() => this.target());
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("sticky top-0 z-40 h-0.75 w-full overflow-hidden", this.userClass()));
  protected readonly LABELS = LABELS;
  protected readonly Math = Math;
}

/** A round button that goes back to the top, with the progress as a ring around it. */
@Component({
  selector: "[liteScrollToTop]",
  imports: [Icon],
  host: {
    type: "button",
    "data-slot": "scroll-to-top",
    "[attr.aria-label]": "ariaLabel() ?? (labels()?.top ?? LABELS.top)",
    "[attr.inert]": "!shown() ? '' : null",
    "(click)": "onButtonClick($event)",
    "[class]": "classes()",
  },
  template: `
    <svg aria-hidden="true" viewBox="0 0 44 44" fill="none" stroke-width="2" class="absolute inset-0 size-full -rotate-90">
      <circle cx="22" cy="22" [attr.r]="RADIUS" class="stroke-line"></circle>
      <circle
        cx="22"
        cy="22"
        [attr.r]="RADIUS"
        stroke-linecap="round"
        [attr.stroke-dasharray]="ROUND"
        [attr.stroke-dashoffset]="ROUND * (1 - progress())"
        class="stroke-primary"
      ></circle>
    </svg>
    <svg [liteIcon]="arrowUpStrokeIcon" class="size-5"></svg>
  `,
})
export class ScrollToTop {
  readonly target = input<HTMLElement | null>();
  /** It shows once this share of the way is scrolled, from 0 to 1. */
  readonly showAfter = input(0.1, { transform: numberAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly progress = useScrollProgress(() => this.target());
  protected readonly shown = computed(() => this.progress() > this.showAfter());
  protected onButtonClick(event: MouseEvent) {
    (this.target() ?? window).scrollTo({ top: 0, behavior: "smooth" });
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-bg text-fg shadow-md transition-[opacity,scale,visibility,background-color] duration-(--duration-slow) ease-spring-snappy hover:bg-muted",
      !this.shown() && "invisible scale-75 opacity-0",
      this.userClass(),
    ),
  );
  protected readonly LABELS = LABELS;
  protected readonly RADIUS = RADIUS;
  protected readonly ROUND = ROUND;
  protected readonly arrowUpStrokeIcon = arrowUpStrokeIcon;
}
