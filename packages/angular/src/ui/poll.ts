import { afterRenderEffect, booleanAttribute, Component, computed, input, linkedSignal, model, output, signal } from "@angular/core";
import { checkCircleSolidIcon, checkStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, uid } from "@/lib/reactive";
import { Button } from "./button";
import { checkboxVariants } from "./checkbox";
import { fill } from "./input-utils";
import { radioVariants } from "./radio-group";

const LABELS = {
  vote: "Vote",
  change: "Change vote",
  votes: "{count} votes",
  oneVote: "1 vote",
  yours: "Your vote",
  closed: "Final results",
};

export type PollOption = {
  id: string;
  label: string;
  /** Votes of other people. The vote given here is added to it. */
  votes: number;
};

/** A question people vote on. After the vote, the answers turn into bars that grow to their share. */
@Component({
  selector: "[litePoll]",
  imports: [Button, Icon],
  host: {
    "data-slot": "poll",
    "[attr.tabindex]": "tabindex() ?? -1",
    "[attr.aria-labelledby]": "ariaLabelledby() ?? id + '-question'",
    "(submit)": "onFormSubmit($event)",
    "[class]": "classes()",
  },
  template: `
    <p [attr.id]="id + '-question'" class="text-body font-medium text-fg">{{ question() }}</p>
    @if (results()) {
      <ul role="list" class="flex flex-col gap-1.5">
        @for (option of options(); track option.id; let i = $index) {
          <li class="relative flex min-h-10 items-center gap-2 overflow-hidden rounded-md bg-surface px-3 text-small text-fg">
            <span
              aria-hidden="true"
              [style]="{ width: (total() === 0 ? 0 : Math.round((counts()[i] / total()) * 100)) + '%' }"
              [class]="
                cn(
                  'absolute inset-y-0 left-0 animate-grow-x rounded-md transition-[width] duration-(--duration-slowest)',
                  value().includes(option.id) ? 'bg-primary-subtle' : 'bg-muted'
                )
              "
            ></span>
            <span [class]="cn('relative min-w-0 py-2', counts()[i] === most() && 'font-medium')">{{ option.label }}</span>
            @if (value().includes(option.id)) {
              <span class="relative flex shrink-0 text-link">
                <svg [liteIcon]="checkCircleSolidIcon" class="size-4 animate-spring-in"></svg>
                <span class="sr-only">{{ l().yours }}</span>
              </span>
            }
            <span [class]="cn('relative ml-auto shrink-0 tabular-nums', counts()[i] === most() ? 'font-medium' : 'text-fg-muted')"
              >{{ total() === 0 ? 0 : Math.round((counts()[i] / total()) * 100) }}%
            </span>
          </li>
        }
      </ul>
    } @else {
      <div [attr.role]="multiple() ? 'group' : 'radiogroup'" [attr.aria-labelledby]="id + '-question'" class="flex flex-col gap-1.5">
        @for (option of options(); track option.id) {
          <label
            [class]="
              cn(
                'flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-small text-fg transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring',
                chosen().includes(option.id) ? 'border-primary bg-primary-subtle' : 'border-line hover:bg-muted'
              )
            "
          >
            <input
              [attr.type]="multiple() ? 'checkbox' : 'radio'"
              [attr.name]="id + '-option'"
              [checked]="chosen().includes(option.id)"
              (change)="chosen.set(multiple() ? chosen().includes(option.id) ? chosen().filter((other) => other !== option.id) : [...chosen(), option.id] : [option.id])"
              class="sr-only"
            />
            <span
              aria-hidden="true"
              [attr.data-state]="chosen().includes(option.id) ? 'checked' : 'unchecked'"
              [class]="multiple() ? checkboxVariants() : radioVariants()"
            >
              @if (chosen().includes(option.id)) {
                @if (multiple()) {
                  <svg [liteIcon]="checkStrokeIcon"></svg>
                } @else {
                  <span class="animate-spring-in rounded-full bg-primary-fg"></span>
                }
              }</span
            >&ngsp;{{ option.label }}</label
          >
        }
      </div>
    }
    <div class="flex min-h-8 items-center justify-between gap-3">
      <p class="text-caption text-fg-muted">
        {{
          [total() === 1 ? l().oneVote : fill(l().votes, { count: total().toLocaleString("en-US") }), closed() ? l().closed : note()]
            .filter(Boolean)
            .join(" · ")
        }}
      </p>
      @if (!results()) {
        <button liteButton size="sm" type="submit" [attr.disabled]="chosen().length === 0 ? '' : null">{{ l().vote }}</button>
      }
      @if (results() && !closed()) {
        <button liteButton size="sm" variant="ghost" (click)="onButtonClick()">{{ l().change }}</button>
      }
    </div>
  `,
})
export class Poll {
  readonly question = input.required<string>();
  readonly options = input.required<PollOption[]>();
  /** Ids this person voted for. An empty list shows the choices. */
  readonly value = model<string[]>([]);
  /** More than one answer can be chosen. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Voting is over: only the results show. */
  readonly closed = input(false, { transform: booleanAttribute });
  /** Text after the number of votes, such as "2 days left". */
  readonly note = input<string>();
  readonly labels = input<Partial<typeof LABELS>>();
  readonly vote = output<string[]>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  private readonly form = hostElement<HTMLFormElement>();
  protected readonly chosen = linkedSignal(() => this.value());
  protected readonly changing = signal(false);
  protected readonly voted = signal(false);
  protected readonly results = computed(() => this.closed() || (this.value().length > 0 && !this.changing()));
  protected readonly counts = computed(() => this.options().map((option) => option.votes + (this.value().includes(option.id) ? 1 : 0)));
  protected readonly total = computed(() => this.counts().reduce((sum, count) => sum + count, 0));
  protected readonly most = computed(() => Math.max(...this.counts()));
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (this.chosen().length === 0) return;
    this.value.set(this.chosen());
    this.vote.emit(this.chosen());
    this.changing.set(false);
    this.voted.set(true);
  }
  protected onButtonClick() {
    this.chosen.set(this.value());
    this.changing.set(true);
    this.voted.set(false);
  }
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", this.userClass()));
  protected readonly Math = Math;
  protected readonly cn = cn;
  protected readonly checkCircleSolidIcon = checkCircleSolidIcon;
  protected readonly checkboxVariants = checkboxVariants;
  protected readonly radioVariants = radioVariants;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly fill = fill;
  protected readonly Boolean = Boolean;
  constructor() {
    // The Vote button goes away once it is pressed: keep the focus on the poll instead of losing it.
    afterRenderEffect(() => {
      if (this.voted()) this.form?.focus({ preventScroll: true });
    });
  }
}
