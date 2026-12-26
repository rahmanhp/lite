import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react-native";
import { useAnnounce } from "@/lib/announce";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Text } from "./text";

const LABELS = {
  versions: "Versions",
  previous: "Previous version",
  next: "Next version",
  /** The visible place. */
  place: (index: number, count: number) => `${index} of ${count}`,
  /** What screen readers hear after a change. */
  announce: (index: number, count: number) => `Version ${index} of ${count}`,
};

export type BranchSwitcherProps = Omit<BoxProps, "children"> & {
  /** The version on the screen, from 0. */
  index: number;
  /** How many versions there are. Shows nothing below 2. */
  count: number;
  onIndexChange?: (index: number) => void;
  labels?: Partial<typeof LABELS>;
};

/** Previous, "2 of 3", next. */
export function BranchSwitcher({ index, count, onIndexChange, labels, ...props }: BranchSwitcherProps) {
  const l = { ...LABELS, ...labels };
  useAnnounce(l.announce(index + 1, count));
  if (count < 2) return null;
  return (
    <Box row align="center" self="start" role="group" aria-label={l.versions} {...props}>
      <IconButton size="sm" color="fgMuted" aria-label={l.previous} disabled={index <= 0} onPress={() => onIndexChange?.(index - 1)}>
        <ChevronLeftStrokeIcon />
      </IconButton>
      <Text variant="caption" color="fgMuted" tabular aria-label={l.announce(index + 1, count)}>
        {l.place(index + 1, count)}
      </Text>
      <IconButton size="sm" color="fgMuted" aria-label={l.next} disabled={index >= count - 1} onPress={() => onIndexChange?.(index + 1)}>
        <ChevronRightStrokeIcon />
      </IconButton>
    </Box>
  );
}
