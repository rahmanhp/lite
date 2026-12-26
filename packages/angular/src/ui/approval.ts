import { afterRenderEffect, booleanAttribute, Component, computed, input, output } from "@angular/core";
import { cancelStrokeIcon, checkStrokeIcon, shieldCheckStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, uid } from "@/lib/reactive";
import { Button } from "./button";

const LABELS = {
  once: "Allow once",
  always: "Always allow",
  deny: "Do not allow",
  approved: "Allowed",
  denied: "Not allowed",
};

const TILES = {
  waiting: ["bg-warning-subtle text-warning", shieldCheckStrokeIcon],
  approved: ["bg-success-subtle text-success", checkStrokeIcon],
  denied: ["bg-muted text-fg-muted", cancelStrokeIcon],
} as const;

/**
 * Figma `Web / Approval`: a yes or no before the assistant does something that matters. The card stays in the
 * conversation and never takes the focus when it appears; after the answer it says what was chosen.
 */
@Component({
  selector: "[liteApproval]",
  imports: [Button, Icon],
  host: {
    "[attr.title]": "null",
    "data-slot": "approval",
    "[attr.data-status]": "status()",
    role: "group",
    "[attr.tabindex]": "tabindex() ?? -1",
    "[attr.aria-labelledby]": "ariaLabelledby() ?? id + '-title'",
    "[attr.aria-describedby]": "ariaDescribedby() ?? (line() ? id + '-details' : undefined)",
    "[class]": "classes()",
  },
  template: `
    <div [class]="cn('flex gap-3', waiting() ? 'items-start' : 'items-center')">
      <span
        aria-hidden="true"
        [class]="cn('flex size-8 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4', tileIcon()[0])"
      >
        <svg [liteIcon]="tileIcon()[1]"></svg>
      </span>
      <div aria-live="polite" class="flex min-w-0 flex-1 flex-col gap-0.5">
        <p [attr.id]="id + '-title'" class="text-small font-medium text-fg">{{ title() }}</p>
        @if (line()) {
          <p [attr.id]="id + '-details'" class="text-caption text-fg-muted">{{ line() }}</p>
        }
      </div>
    </div>
    @if (waiting()) {
      <div class="flex flex-wrap justify-end gap-2">
        <button liteButton size="sm" variant="ghost" (click)="answer(onDeny())">{{ l().deny }}</button>
        @if (allowAlways()) {
          <button liteButton size="sm" variant="secondary" (click)="answer(() => allow.emit('always'))">{{ l().always }}</button>
        }
        <button liteButton size="sm" (click)="answer(() => allow.emit('once'))">{{ l().once }}</button>
      </div>
    }
  `,
})
export class Approval {
  /** The action as a short question, such as "Send this email?". */
  readonly title = input.required<string>();
  /** Who or what it touches, and if it can be undone. */
  readonly details = input<string>();
  /** Hides the buttons after an answer. */
  readonly status = input<"waiting" | "approved" | "denied">("waiting");
  /** The line after an answer, such as "Allowed once, at 9:41". */
  readonly result = input<string>();
  readonly onDeny = input<(() => void) | undefined>();
  /** Set to false for actions that need a yes every time, such as a payment. */
  readonly allowAlways = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  readonly allow = output<"once" | "always">();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  private readonly card = hostElement<HTMLDivElement>();
  private answered = false;
  protected readonly waiting = computed(() => this.status() === "waiting");
  protected answer(run?: () => void) {
    this.answered = true;
    run?.();
  }
  protected readonly tileIcon = computed(() => TILES[this.status()]);
  protected readonly line = computed(() =>
    this.waiting() ? this.details() : (this.result() ?? this.l()[this.status() as "approved" | "denied"]),
  );
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedby = input<string>(undefined, { alias: "aria-describedby" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", this.userClass()));
  protected readonly cn = cn;
  constructor() {
    // The buttons go away after an answer: keep the focus on the card instead of losing it.
    afterRenderEffect(() => {
      if (!this.waiting() && this.answered) this.card?.focus({ preventScroll: true });
      this.answered = false;
    });
  }
}
