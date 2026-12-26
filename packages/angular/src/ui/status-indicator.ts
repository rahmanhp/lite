import { booleanAttribute, Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";

const TONES = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-link",
  neutral: "text-fg-muted",
};

const SIZES = {
  sm: ["gap-1.5 text-caption", "size-1.5"],
  md: ["gap-2 text-small", "size-2"],
  lg: ["gap-2.5 text-body", "size-2.5"],
};

/**
 * A dot with a word: is it online, does it work, is it live. The neutral dot is an open ring, so "off" does not
 * depend on its color.
 */
@Component({
  selector: "[liteStatusIndicator]",
  host: { "data-slot": "status-indicator", "[attr.data-tone]": "tone()", "[class]": "classes()" },
  template: `
    <span aria-hidden="true" [class]="cn('relative flex shrink-0 rounded-full', textDot()[1], TONES[tone()])">
      @if (pulse()) {
        <span class="absolute inset-0 animate-ping rounded-full bg-current opacity-60"></span>
      }
      <span [class]="cn('relative size-full rounded-full', tone() === 'neutral' ? 'border-[1.5px] border-current' : 'bg-current')"></span>
    </span>
    <span [class]="cn(hideLabel() && 'sr-only')">
      <ng-content />
    </span>
  `,
})
export class StatusIndicator {
  readonly tone = input<keyof typeof TONES>("neutral");
  /** Shows the dot alone, on an Avatar or in a tight table. */
  readonly hideLabel = input(false, { transform: booleanAttribute });
  /** Waves around the dot, for something that happens right now. */
  readonly pulse = input(false, { transform: booleanAttribute });
  readonly size = input<keyof typeof SIZES>("md");
  protected readonly textDot = computed(() => SIZES[this.size()]);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("inline-flex items-center font-medium text-fg", this.textDot()[0], this.userClass()));
  protected readonly cn = cn;
  protected readonly TONES = TONES;
}
