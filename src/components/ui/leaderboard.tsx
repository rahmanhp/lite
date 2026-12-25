import { CaretDownSolidIcon, CaretUpSolidIcon, MinusStrokeIcon } from "@liteds/icons-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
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

export type LeaderboardProps = Omit<ComponentProps<"ol">, "children"> & {
  /** In any order: the highest score comes first. The same score gives the same place. */
  entries: LeaderboardEntry[];
  /** After the score, such as "pts". */
  unit?: string;
  /** A bar under each name that shows its score next to the first. */
  bars?: boolean;
  /** At the end of a row, in place of the change. */
  renderEnd?: (entry: LeaderboardEntry) => ReactNode;
  labels?: Partial<typeof LABELS>;
};

/** Gold, silver and bronze: the first three places. */
const MEDALS = ["bg-(--liteds-amber-400) text-(--liteds-amber-950)", "bg-(--liteds-neutral-300) text-(--liteds-neutral-900)", "bg-(--liteds-amber-700) text-(--liteds-white)"];

/** People or teams by score, with their place and how it changed. */
export function Leaderboard({ entries, unit, bars = false, renderEnd, labels, className, ...props }: LeaderboardProps) {
  const l = { ...LABELS, ...labels };
  const sorted = [...entries].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0) || b.score - a.score);
  const best = Math.max(1, ...sorted.map((entry) => entry.score));
  return (
    <ol data-slot="leaderboard" role="list" className={cn("flex w-full flex-col gap-1 text-left", className)} {...props}>
      {sorted.map((entry) => {
        const rank = entry.rank ?? sorted.findIndex((other) => other.score === entry.score) + 1;
        const { change } = entry;
        return (
          <li key={entry.id} className={cn("flex min-h-13 items-center gap-3 rounded-md px-3 py-2", entry.you && "bg-primary-subtle")}>
            <span className={cn("flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums", MEDALS[rank - 1] ?? "text-fg-muted")}>
              <span className="sr-only">{fill(l.rank, { rank })}</span>
              <span aria-hidden="true">{rank}</span>
            </span>
            <PersonAvatar person={entry} className={cn("size-8 text-caption font-semibold", entry.you && "bg-bg")} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex min-w-0 items-baseline gap-1.5 text-small font-medium text-fg">
                <span className="truncate">{entry.name}</span>
                {entry.you && <span className="shrink-0 text-caption font-semibold text-link">{l.you}</span>}
              </span>
              {entry.detail && <span className="truncate text-caption text-fg-muted">{entry.detail}</span>}
              {bars && (
                <span aria-hidden="true" className={cn("mt-1.5 h-1.5 overflow-hidden rounded-full", entry.you ? "bg-bg" : "bg-muted")}>
                  <span className="block h-full animate-grow-x rounded-full bg-primary transition-[width] duration-(--duration-slowest)" style={{ width: `${(entry.score / best) * 100}%` }} />
                </span>
              )}
            </span>
            <span className="shrink-0 text-right text-small font-semibold text-fg">
              <RollingNumber value={entry.score} />
              {unit && <span className="text-caption font-regular text-fg-muted"> {unit}</span>}
            </span>
            {renderEnd
              ? renderEnd(entry)
              : change !== undefined && (
                  <span className={cn("flex w-8 shrink-0 items-center justify-end gap-0.5 text-caption font-medium tabular-nums", change > 0 ? "text-success" : change < 0 ? "text-danger" : "text-fg-muted")}>
                    {change > 0 ? <CaretUpSolidIcon aria-hidden="true" className="size-3" /> : change < 0 ? <CaretDownSolidIcon aria-hidden="true" className="size-3" /> : <MinusStrokeIcon aria-hidden="true" className="size-3" />}
                    {change !== 0 && <span aria-hidden="true">{Math.abs(change)}</span>}
                    <span className="sr-only">{change === 0 ? l.same : fill(change > 0 ? l.up : l.down, { count: Math.abs(change) })}</span>
                  </span>
                )}
          </li>
        );
      })}
    </ol>
  );
}
