import { booleanAttribute, Component, computed, input } from "@angular/core";
import { caretDownSolidIcon, caretUpSolidIcon, minusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { fill } from "./input-utils";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { RollingNumber } from "./rolling-number";

const LABELS = { rank: "Rank {rank}", up: "Up {count}", down: "Down {count}", same: "No change", you: "You" };

export type LeaderboardEntry = PickablePerson & {
  score: number;
  /** Places gained (+) or lost (−) since last time. */
  change?: number;
  /** The person who looks: the row stands out. */
  you?: boolean;
  /** The place, when the list leaves people out: 24 for the 24th. */
  rank?: number;
};

/** Gold, silver and bronze: the first three places. */
const MEDALS = [
  "bg-(--liteds-amber-400) text-(--liteds-amber-950)",
  "bg-(--liteds-neutral-300) text-(--liteds-neutral-900)",
  "bg-(--liteds-amber-700) text-(--liteds-white)",
];

/** People or teams by score, with their place and how it changed. */
@Component({
  selector: "[liteLeaderboard]",
  imports: [Icon, PersonAvatar, Render, RollingNumber],
  host: { "data-slot": "leaderboard", role: "list", "[class]": "classes()" },
  template: `
    @for (entry of sorted(); track entry.id) {
      <li [class]="cn('flex min-h-13 items-center gap-3 rounded-md px-3 py-2', entry.you && 'bg-primary-subtle')">
        <span
          [class]="cn('flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums', MEDALS[(entry.rank ?? sorted().findIndex((other) => other.score === entry.score) + 1) - 1] ?? 'text-fg-muted')"
        >
          <span
            class="sr-only"
            >{{ fill(l().rank, { rank: entry.rank ?? sorted().findIndex((other) => other.score === entry.score) + 1 }) }}</span
          >
          <span aria-hidden="true">{{ entry.rank ?? sorted().findIndex((other) => other.score === entry.score) + 1 }}</span>
        </span>
        <span litePersonAvatar [person]="entry" [class]="cn('size-8 text-caption font-semibold', entry.you && 'bg-bg')"></span>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="flex min-w-0 items-baseline gap-1.5 text-small font-medium text-fg">
            <span class="truncate">{{ entry.name }}</span>
            @if (entry.you) {
              <span class="shrink-0 text-caption font-semibold text-link">{{ l().you }}</span>
            }
          </span>
          @if (entry.detail) {
            <span class="truncate text-caption text-fg-muted">{{ entry.detail }}</span>
          }
          @if (bars()) {
            <span aria-hidden="true" [class]="cn('mt-1.5 h-1.5 overflow-hidden rounded-full', entry.you ? 'bg-bg' : 'bg-muted')">
              <span
                class="block h-full animate-grow-x rounded-full bg-primary transition-[width] duration-(--duration-slowest)"
                [style]="{ width: (entry.score / best()) * 100 + '%' }"
              ></span>
            </span>
          }
        </span>
        <span class="shrink-0 text-right text-small font-semibold text-fg">
          <span liteRollingNumber [value]="entry.score"></span>
          @if (unit()) {
            <span class="text-caption font-regular text-fg-muted">{{ unit() }}</span>
          }
        </span>
        @if (end()) {
          <ng-container *liteRender="end(); with: { entry: entry }; let text">{{ text }}</ng-container>
        } @else if (entry.change !== undefined) {
          <span
            [class]="
              cn(
                'flex w-8 shrink-0 items-center justify-end gap-0.5 text-caption font-medium tabular-nums',
                entry.change > 0 ? 'text-success' : entry.change < 0 ? 'text-danger' : 'text-fg-muted'
              )
            "
          >
            @if (entry.change > 0) {
              <svg [liteIcon]="caretUpSolidIcon" class="size-3"></svg>
            } @else if (entry.change < 0) {
              <svg [liteIcon]="caretDownSolidIcon" class="size-3"></svg>
            } @else {
              <svg [liteIcon]="minusStrokeIcon" class="size-3"></svg>
            }
            @if (entry.change !== 0) {
              <span aria-hidden="true">{{ Math.abs(entry.change) }}</span>
            }
            <span class="sr-only">{{
              entry.change === 0 ? l().same : fill(entry.change > 0 ? l().up : l().down, { count: Math.abs(entry.change) })
            }}</span>
          </span>
        }
      </li>
    }
  `,
})
export class Leaderboard {
  /** In any order: the highest score comes first. The same score gives the same place. */
  readonly entries = input.required<LeaderboardEntry[]>();
  /** After the score, such as "pts". */
  readonly unit = input<string>();
  /** A bar under each name that shows its score next to the first. */
  readonly bars = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  readonly end = input<Content>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly sorted = computed(() => [...this.entries()].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0) || b.score - a.score));
  protected readonly best = computed(() => Math.max(1, ...this.sorted().map((entry) => entry.score)));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-1 text-left", this.userClass()));
  protected readonly cn = cn;
  protected readonly MEDALS = MEDALS;
  protected readonly fill = fill;
  protected readonly caretUpSolidIcon = caretUpSolidIcon;
  protected readonly caretDownSolidIcon = caretDownSolidIcon;
  protected readonly minusStrokeIcon = minusStrokeIcon;
  protected readonly Math = Math;
}
