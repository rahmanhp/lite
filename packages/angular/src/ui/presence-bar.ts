import { Component, computed, inject, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Portal } from "@/lib/overlay";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Button } from "./button";
import { type PersonColor, personColors } from "./data-utils";
import { fill } from "./input-utils";
import { initialsOf, type PickablePerson } from "./people-picker";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const LABELS = {
  here: "{count} people here",
  oneHere: "1 person here",
  you: "You",
  active: "Active",
  idle: "Away",
  follow: "Follow",
  following: "Stop following",
};

export type PresentPerson = PickablePerson & {
  /** The ring around the picture, the same as the person's cursor. */
  color?: PersonColor;
  /** `idle` people are still here but do nothing: their picture fades. */
  state?: "active" | "idle";
  /** The person who looks. */
  you?: boolean;
};

const COLORS = Object.keys(personColors) as PersonColor[];

/** People without a color get one by their place. */
const colorOf = (person: PresentPerson, i: number) => personColors[person.color ?? COLORS[i % COLORS.length]];

/** Who has the same page open. Press the pictures for the names, and to follow someone. */
@Component({
  selector: "button[litePresenceBar]",
  imports: [Avatar, AvatarFallback, AvatarImage, Button, PopoverContent, Portal],
  host: { type: "button", "data-slot": "presence-bar", "[class]": "classes()" },
  hostDirectives: [Popover, PopoverTrigger],
  template: `
    <span class="sr-only">{{ here() }}</span>
    @for (person of shown(); track person.id; let i = $index) {
      <span
        [style]="{ boxShadow: '0 0 0 2px ' + colorOf(person, i) }"
        [class]="
          cn(
            'relative flex size-7 animate-spring-in rounded-full bg-bg',
            person.id === following() && 'outline-2 outline-offset-3 outline-link',
            undefined
          )
        "
      >
        <span
          liteAvatar
          aria-hidden="true"
          [class]="
            cn('size-7 border-2 border-bg text-caption-sm font-semibold', person.state === 'idle' && 'grayscale *:bg-muted *:text-fg-muted')
          "
        >
          @if (person.src) {
            <img liteAvatarImage [src]="person.src" alt="" />
          }
          <span liteAvatarFallback>{{ initialsOf(person.name) }}</span>
        </span>
      </span>
    }
    @if (rest() > 0) {
      <span
        aria-hidden="true"
        class="flex h-7 min-w-7 items-center justify-center rounded-full bg-muted px-1.5 text-caption font-semibold text-fg-muted tabular-nums"
        >+{{ rest() }}</span
      >
    }

    <div *litePortal litePopoverContent align="end" [aria-label]="here()" [collisionPadding]="8" class="w-72 gap-1 p-2">
      <p class="px-2 py-1 text-caption font-medium text-fg-muted">{{ here() }}</p>
      <ul role="list" class="flex max-h-72 flex-col overflow-y-auto">
        @for (person of people(); track person.id; let i = $index) {
          <li class="flex min-h-12 items-center gap-3 rounded-md px-2">
            <span
              [style]="{ boxShadow: '0 0 0 2px ' + colorOf(person, i) }"
              [class]="
                cn(
                  'relative flex size-7 animate-spring-in rounded-full bg-bg',
                  person.id === following() && 'outline-2 outline-offset-3 outline-link',
                  'shrink-0'
                )
              "
            >
              <span
                liteAvatar
                aria-hidden="true"
                [class]="
                  cn(
                    'size-7 border-2 border-bg text-caption-sm font-semibold',
                    person.state === 'idle' && 'grayscale *:bg-muted *:text-fg-muted'
                  )
                "
              >
                @if (person.src) {
                  <img liteAvatarImage [src]="person.src" alt="" />
                }
                <span liteAvatarFallback>{{ initialsOf(person.name) }}</span>
              </span>
            </span>
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate text-small font-medium text-fg"
                >{{ person.name }}
                @if (person.you) {
                  <span class="font-regular text-fg-muted"> ({{ l().you }})</span>
                }
              </span>
              <span class="truncate text-caption text-fg-muted">{{
                [person.state === "idle" ? l().idle : l().active, person.detail].filter(Boolean).join(" · ")
              }}</span>
            </span>
            @if (onFollow() && !person.you) {
              <button
                liteButton
                size="sm"
                [variant]="person.id === following() ? 'secondary' : 'ghost'"
                [aria-label]="(person.id === following() ? l().following : l().follow) + ': ' + person.name"
                (click)="onFollow()?.(person.id === following() ? null : person.id)"
              >
                {{ person.id === following() ? l().following : l().follow }}
              </button>
            }
          </li>
        }
      </ul>
    </div>
  `,
})
export class PresenceBar {
  protected readonly popover = inject(Popover);
  readonly people = input.required<PresentPerson[]>();
  /** Pictures shown; the rest is a number. */
  readonly max = input(4, { transform: numberAttribute });
  /** The person whose view is followed, by id. */
  readonly following = input<string | null>(null);
  /** Adds a Follow button for each person in the list. */
  readonly onFollow = input<((id: string | null) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly shown = computed(() => this.people().slice(0, this.people().length > this.max() ? this.max() - 1 : this.max()));
  protected readonly rest = computed(() => this.people().length - this.shown().length);
  protected readonly here = computed(() =>
    this.people().length === 1 ? this.l().oneHere : fill(this.l().here, { count: this.people().length }),
  );
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-1.5 transition-colors hover:bg-muted",
      this.userClass(),
    ),
  );
  protected readonly colorOf = colorOf;
  protected readonly cn = cn;
  protected readonly initialsOf = initialsOf;
  protected readonly Boolean = Boolean;
}
