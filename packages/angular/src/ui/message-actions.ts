import { afterRenderEffect, booleanAttribute, Component, computed, inject, input, model, signal } from "@angular/core";
import { arrowClockwiseStrokeIcon, checkStrokeIcon, copyStrokeIcon, thumbDownStrokeIcon, thumbUpStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { watch } from "@/lib/reactive";
import { Toolbar, ToolbarButton } from "@/lib/toolbar";
import { IconButton, type IconButtonSize } from "./icon-button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

export type MessageRating = "good" | "bad" | null;

const LABELS = {
  actions: "Message actions",
  copy: "Copy",
  copied: "Copied",
  good: "Good reply",
  bad: "Bad reply",
  retry: "Try again",
};

/** One action, with its name as a tooltip. */
@Component({
  selector: "[liteMessageActionsAction]",
  imports: [Portal, TooltipContent],
  hostDirectives: [Tooltip, TooltipTrigger, ToolbarButton],
  host: { "[attr.aria-label]": "label()" },
  template: `
    <ng-content />
    <div *litePortal liteTooltipContent aria-hidden="true">{{ label() }}</div>
  `,
})
class Action extends IconButton {
  private readonly tooltip = inject(Tooltip);
  readonly label = input.required<string>();
  /** Keep the tooltip open, to say what just happened. */
  readonly hold = input(false, { transform: booleanAttribute });
  override readonly size = input<IconButtonSize>("sm");
  protected override readonly more = "text-fg-muted hover:text-fg";

  constructor() {
    super();
    watch(
      () => this.hold(),
      (hold) => this.tooltip.hold(hold),
    );
  }
}

const chosen = "bg-primary-subtle text-link hover:bg-primary-subtle hover:text-link";

/**
 * Figma `Web / Message Actions`: copy, rate or retry a reply. 32px ghost buttons in a toolbar: Tab reaches the row
 * once and the arrow keys move inside it. The chosen rating is `link` on `primary-subtle`.
 */
@Component({
  selector: "[liteMessageActions]",
  imports: [Action, Icon],
  host: { "data-slot": "message-actions", "[attr.aria-label]": "l().actions", "[class]": "classes()" },
  hostDirectives: [Toolbar, TooltipProvider],
  template: `
    @if (text() !== undefined) {
      <button
        liteMessageActionsAction
        [label]="copied() ? l().copied : l().copy"
        [hold]="copied()"
        (click)="copy()"
        [class]="cn(copied() && 'text-success hover:text-success')"
      >
        @if (copied()) {
          <svg [liteIcon]="checkStrokeIcon"></svg>
        } @else {
          <svg [liteIcon]="copyStrokeIcon"></svg>
        }
      </button>
    }
    @if (rateable()) {
      <button
        liteMessageActionsAction
        [label]="l().good"
        [attr.aria-pressed]="rating() === 'good'"
        (click)="rating.set(rating() === 'good' ? null : 'good')"
        [class]="cn(rating() === 'good' && chosen)"
      >
        <svg [liteIcon]="thumbUpStrokeIcon"></svg>
      </button>
      <button
        liteMessageActionsAction
        [label]="l().bad"
        [attr.aria-pressed]="rating() === 'bad'"
        (click)="rating.set(rating() === 'bad' ? null : 'bad')"
        [class]="cn(rating() === 'bad' && chosen)"
      >
        <svg [liteIcon]="thumbDownStrokeIcon"></svg>
      </button>
    }
    @if (onRetry()) {
      <button liteMessageActionsAction [label]="l().retry" (click)="onRetry()?.()">
        <svg [liteIcon]="arrowClockwiseStrokeIcon"></svg>
      </button>
    }
    <ng-content />
    <span role="status" class="sr-only">{{ copied() ? l().copied : "" }}</span>
  `,
})
export class MessageActions {
  protected readonly tooltipProvider = inject(TooltipProvider);
  /** What Copy puts on the clipboard. Shows Copy when set. */
  readonly text = input<string>();
  /** Shows Good and Bad reply, which change `rating`. */
  readonly rateable = input(false, { transform: booleanAttribute });
  readonly rating = model<MessageRating>(null);
  /** Shows Try again when set. */
  readonly onRetry = input<(() => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly copied = signal(false);
  protected async copy() {
    try {
      await navigator.clipboard.writeText(this.text() ?? "");
      this.copied.set(true);
    } catch {
      // The browser refused the clipboard: say nothing rather than a false "Copied".
    }
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-fit items-center gap-0.5", this.userClass()));
  protected readonly cn = cn;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly copyStrokeIcon = copyStrokeIcon;
  protected readonly chosen = chosen;
  protected readonly thumbUpStrokeIcon = thumbUpStrokeIcon;
  protected readonly thumbDownStrokeIcon = thumbDownStrokeIcon;
  protected readonly arrowClockwiseStrokeIcon = arrowClockwiseStrokeIcon;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.copied()) return;
      const timer = setTimeout(() => this.copied.set(false), 2000);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
