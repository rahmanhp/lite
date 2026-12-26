import { afterRenderEffect, booleanAttribute, Component, computed, input, output, signal } from "@angular/core";
import { checkStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, uid } from "@/lib/reactive";
import { Button } from "./button";

const LABELS = { send: "Send", skip: "Skip", skipped: "Skipped" };

/**
 * Figma `Web / Clarifying Question`: a question with ready answers, as radio buttons or checkboxes in 36px rows. The
 * number keys pick an answer while the group has focus and Enter sends it; then only the answer stays.
 */
@Component({
  selector: "[liteClarifyingQuestion]",
  imports: [Button, Icon],
  host: {
    "data-slot": "clarifying-question",
    "[attr.tabindex]": "tabindex() ?? -1",
    "[attr.aria-labelledby]": "ariaLabelledby() ?? id + '-question'",
    "(submit)": "onFormSubmit($event)",
    "[class]": "classes()",
  },
  template: `
    @let final = this.final();
    <p [attr.id]="id + '-question'" class="text-small font-medium text-fg">{{ question() }}</p>
    @if (final) {
      <p class="flex items-center gap-2 text-small text-fg-muted">
        @if (final.length > 0) {
          <svg [liteIcon]="checkStrokeIcon" class="size-4 shrink-0 text-success"></svg>
        }
        &ngsp;{{ final.length > 0 ? final.join(", ") : l().skipped }}
      </p>
    } @else {
      <div
        [attr.role]="multiple() ? 'group' : 'radiogroup'"
        [attr.aria-labelledby]="id + '-question'"
        (keydown)="onKeyDown($event)"
        class="flex flex-col gap-1.5"
      >
        @for (text of answers(); track text; let i = $index) {
          <label
            [class]="
              cn(
                'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-small text-fg transition-colors duration-(--duration-fast) has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring',
                chosen().includes(text) ? 'border-primary bg-primary-subtle' : 'border-line hover:bg-muted'
              )
            "
          >
            <input
              [attr.type]="multiple() ? 'checkbox' : 'radio'"
              [attr.name]="id + '-answer'"
              [value]="text"
              [checked]="chosen().includes(text)"
              (change)="pick(text)"
              class="sr-only"
            />
            <span
              aria-hidden="true"
              [class]="
                cn(
                  'flex size-4.5 shrink-0 items-center justify-center rounded-sm text-caption text-fg-muted tabular-nums',
                  chosen().includes(text) ? 'bg-bg' : 'bg-muted'
                )
              "
              >{{ i + 1 }}</span
            >
            <span class="min-w-0 flex-1">{{ text }}</span>
            @if (chosen().includes(text)) {
              <svg [liteIcon]="checkStrokeIcon" class="size-4 shrink-0 text-link"></svg>
            }
          </label>
        }
      </div>
      <div [class]="cn('flex gap-2', onSkip() ? 'justify-between' : 'justify-end')">
        @if (onSkip()) {
          <button liteButton size="sm" variant="ghost" (click)="onButtonClick()">{{ l().skip }}</button>
        }
        <button liteButton size="sm" type="submit" [attr.disabled]="chosen().length === 0 ? '' : null">{{ l().send }}</button>
      </div>
    }
  `,
})
export class ClarifyingQuestion {
  readonly question = input.required<string>();
  /** Two to four ready answers, the recommended one first. */
  readonly answers = input.required<string[]>();
  /** More than one answer can be on. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** The answer that was given. Leave it out to let the card keep it; an empty list means it was skipped. */
  readonly answer = input<string[]>();
  /** Shows Skip when set: the assistant chooses. */
  readonly onSkip = input<(() => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  readonly send = output<string[]>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  private readonly form = hostElement<HTMLFormElement>();
  protected readonly chosen = signal<string[]>([]);
  protected readonly given = signal<string[] | null>(null);
  /** The answer that was given, `null` while the card still asks. */
  protected readonly final = computed(() => this.answer() ?? this.given());
  protected pick(value: string) {
    const now = this.chosen();
    if (!this.multiple()) this.chosen.set([value]);
    else
      this.chosen.set(now.includes(value) ? now.filter((v) => v !== value) : this.answers().filter((v) => v === value || now.includes(v)));
  }
  protected sendNow() {
    if (this.final() || this.chosen().length === 0) return;
    this.given.set(this.chosen());
    this.send.emit(this.chosen());
  }
  protected onKeyDown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      this.sendNow();
      return;
    }
    const index = Number(event.key) - 1;
    if (!/^[1-9]$/.test(event.key) || index >= this.answers().length) return;
    event.preventDefault();
    this.pick(this.answers()[index]);
    (event.currentTarget as HTMLElement).querySelectorAll("input")[index]?.focus();
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.sendNow();
  }
  protected onButtonClick() {
    this.given.set([]);
    this.onSkip()?.();
  }
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", this.userClass()));
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly cn = cn;
  constructor() {
    // The answers go away once one is sent: keep the focus on the card instead of losing it.
    afterRenderEffect(() => {
      if (this.given()) this.form?.focus({ preventScroll: true });
    });
  }
}
