import { CaretDownSolidIcon, CaretUpSolidIcon } from "@liteds/icons-react-native";
import { primitives } from "@liteds/tokens-react-native";
import type { ReactNode } from "react";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Badge } from "./badge";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { Bar } from "./progress";
import { Text } from "./text";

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
export type LeaderboardProps = Omit<BoxProps, "children"> & {
  /** In any order: the highest score comes first. The same score gives the same place. */
  entries: readonly LeaderboardEntry[];
  /** After the score, such as "pts". */
  unit?: string;
  /** A bar under each name that shows its score next to the first. */
  bars?: boolean;
  /** At the end of a row, in place of the change. */
  renderEnd?: (entry: LeaderboardEntry) => ReactNode;
  labels?: Partial<typeof LABELS>;
};
/** Gold, silver and bronze: the first three places. */
const MEDALS = [
  [primitives.amber400, primitives.amber950],
  [primitives.neutral300, primitives.neutral900],
  [primitives.amber700, "#ffffff"],
] as const;

/** People or teams by score, with their place and how it changed. */
export function Leaderboard({ entries, unit, bars = false, renderEnd, labels, ...props }: LeaderboardProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const sorted = [...entries].sort((a, b) => b.score - a.score);
  const best = sorted[0]?.score ?? 0;
  return (
    <Box radius="card" border role="list" style={{ overflow: "hidden" }} {...props}>
      {sorted.map((entry, i) => {
        const rank = entry.rank ?? sorted.findIndex((other) => other.score === entry.score) + 1;
        const medal = MEDALS[rank - 1];
        const change = entry.change ?? 0;
        const moved = change > 0 ? fill(l.up, { count: change }) : change < 0 ? fill(l.down, { count: -change }) : l.same;
        const score = `${entry.score.toLocaleString("en-US")}${unit ? ` ${unit}` : ""}`;
        return (
          <Box
            key={entry.id}
            row
            align="center"
            gap={3}
            px={3}
            py={2}
            role="listitem"
            accessible={!renderEnd}
            aria-label={[fill(l.rank, { rank }), entry.name, entry.you && l.you, entry.detail, score, entry.change !== undefined && moved].filter(Boolean).join(", ")}
            bg={entry.you ? "primarySubtle" : undefined}
            style={[{ minHeight: 56 }, i > 0 && { borderTopWidth: 1, borderColor: colors.line }]}
          >
            <Box size={26} align="center" justify="center" radius="full" style={medal && { backgroundColor: medal[0] }}>
              <Text variant="caption" weight="semibold" tabular allowFontScaling={false} color={medal ? (medal[1] as "fg") : "fgMuted"}>
                {rank}
              </Text>
            </Box>
            <PersonAvatar person={entry} />
            <Box flex gap={bars ? 1.5 : 0}>
              <Box row align="center" gap={2}>
                <Text variant="small" weight="medium" truncate>
                  {entry.name}
                </Text>
                {entry.you && <Badge>{l.you}</Badge>}
              </Box>
              {bars ? (
                <Bar value={best > 0 ? (entry.score / best) * 100 : 0} height={6} />
              ) : (
                entry.detail && (
                  <Text variant="caption" color="fgMuted" truncate>
                    {entry.detail}
                  </Text>
                )
              )}
            </Box>
            <Text variant="small" weight="semibold" tabular>
              {entry.score.toLocaleString("en-US")}
              {unit && (
                <Text variant="caption" color="fgMuted">
                  {` ${unit}`}
                </Text>
              )}
            </Text>
            {renderEnd
              ? renderEnd(entry)
              : entry.change !== undefined && (
                  <Box row align="center" justify="end" w={30}>
                    {change === 0 ? (
                      <Text variant="caption" color="fgMuted">
                        –
                      </Text>
                    ) : (
                      <>
                        <Icon as={change > 0 ? CaretUpSolidIcon : CaretDownSolidIcon} size={14} color={change > 0 ? "success" : "danger"} />
                        <Text variant="caption" weight="medium" tabular color={change > 0 ? "success" : "danger"}>
                          {Math.abs(change)}
                        </Text>
                      </>
                    )}
                  </Box>
                )}
          </Box>
        );
      })}
    </Box>
  );
}
