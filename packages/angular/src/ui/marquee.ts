import { NgTemplateOutlet } from "@angular/common";
import { booleanAttribute, Component, computed, input, contentChildren, numberAttribute, signal } from "@angular/core";
import { pauseSolidIcon, playSolidIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";
import { useCalm } from "./effect-utils";

const LABELS = { pause: "Pause the moving row", play: "Play the moving row" };

/**
 * A row that runs past without an end, such as logos or quotes. It stops under the mouse, while something in it has the
 * focus, and with its pause button. With reduced motion it stands still and scrolls by hand.
 */
@Component({
  selector: "[liteMarquee]",
  imports: [Icon, NgTemplateOutlet],
  host: {
    "data-slot": "marquee",
    "[attr.data-paused]": "paused() || undefined",
    "[class]": "classes()",
    "[style]": "{ '--effect-duration': duration() + 's', '--marquee-gap': gap(), ...style() }",
  },
  template: `
    <!-- Without motion the row scrolls by hand, so the keyboard needs a way in too. -->
    <div
      [attr.tabindex]="calm() ? 0 : undefined"
      [class]="
        cn(
          'flex min-h-0 w-full min-w-0 gap-(--marquee-gap) overflow-hidden focus-visible:-outline-offset-2',
          vertical() ? 'flex-col motion-reduce:overflow-y-auto' : 'motion-reduce:overflow-x-auto'
        )
      "
      [style]="fade() ? { maskImage: 'linear-gradient(' + side() + ', transparent, #000 12%, #000 88%, transparent)' } : undefined"
    >
      <div [class]="run()">
        @for (item of items(); track $index) {
          <ng-container [ngTemplateOutlet]="item.template" />
        }
      </div>
      <!-- The same items again, so the row never shows its end. -->
      <div aria-hidden="true" inert [class]="cn(run(), 'motion-reduce:hidden')">
        @for (item of items(); track $index) {
          <ng-container [ngTemplateOutlet]="item.template" />
        }
      </div>
    </div>
    <button
      type="button"
      [attr.aria-label]="paused() ? l().play : l().pause"
      (click)="paused.set(!paused())"
      class="absolute right-2 bottom-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line bg-bg text-fg opacity-0 shadow-sm transition-opacity group-hover/marquee:opacity-100 hover:bg-muted focus-visible:opacity-100 motion-reduce:hidden pointer-coarse:opacity-100"
    >
      @if (paused()) {
        <svg [liteIcon]="playSolidIcon" class="size-3.5"></svg>
      } @else {
        <svg [liteIcon]="pauseSolidIcon" class="size-3.5"></svg>
      }
    </button>
  `,
})
export class Marquee {
  /** The things in the row, each with `*liteItem`: they are drawn twice. */
  protected readonly items = contentChildren(Item);
  readonly style = input<Record<string, string | number>>();
  /** Seconds for one round. */
  readonly duration = input(40, { transform: numberAttribute });
  /** Space between the items, as a CSS length. */
  readonly gap = input("1rem");
  /** Runs to the right, or down. */
  readonly reverse = input(false, { transform: booleanAttribute });
  /** Runs upwards instead of sideways. Give it a height. */
  readonly vertical = input(false, { transform: booleanAttribute });
  /** Fades the two ends out. */
  readonly fade = input(true, { transform: booleanAttribute });
  readonly pauseOnHover = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly paused = signal(false);
  protected readonly calm = useCalm();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly side = computed(() => (this.vertical() ? "to bottom" : "to right"));
  protected readonly run = computed(() =>
    cn(
      "flex shrink-0 items-stretch justify-around gap-(--marquee-gap)",
      this.vertical() ? "min-h-full animate-marquee-y flex-col" : "min-w-full animate-marquee",
      this.reverse() && "[animation-direction:reverse]",
      this.pauseOnHover() && "group-hover/marquee:[animation-play-state:paused]",
      "group-focus-within/marquee:[animation-play-state:paused] motion-reduce:animate-none",
      this.paused() && "[animation-play-state:paused]",
    ),
  );
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("group/marquee relative flex w-full min-w-0", this.vertical() && "h-full min-h-0", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly playSolidIcon = playSolidIcon;
  protected readonly pauseSolidIcon = pauseSolidIcon;
}
