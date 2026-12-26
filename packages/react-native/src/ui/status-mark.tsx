import { CancelStrokeIcon, CheckStrokeIcon, HandPalmStrokeIcon, MinusStrokeIcon } from "@liteds/icons-react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { Enter } from "@/lib/enter";
import { useLoop } from "@/lib/motion";
import { colorOf, useColors, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";

/** Where a piece of work is. */
export type WorkStatus = "pending" | "running" | "waiting" | "done" | "error" | "skipped";

export const WORK_STATUS_LABELS: Record<WorkStatus, string> = { pending: "Not started", running: "Working", waiting: "Needs you", done: "Done", error: "Failed", skipped: "Skipped" };

/** The text and the soft background of each state. */
export const STATUS_COLORS: Record<WorkStatus, [color: Color, bg: Color]> = {
  pending: ["fgMuted", "muted"],
  running: ["link", "primarySubtle"],
  waiting: ["warning", "warningSubtle"],
  done: ["success", "successSubtle"],
  error: ["danger", "dangerSubtle"],
  skipped: ["fgMuted", "muted"],
};
const ICONS = { waiting: HandPalmStrokeIcon, done: CheckStrokeIcon, error: CancelStrokeIcon, skipped: MinusStrokeIcon };

function Ring({ size, running }: { size: number; running: boolean }) {
  const colors = useColors();
  const turn = useLoop(running, 900, { linear: true });
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));
  return (
    <Animated.View style={spin}>
      <Svg viewBox="0 0 20 20" width={size} height={size} fill="none">
        <Circle cx="10" cy="10" r="8" strokeWidth={running ? 2 : 1.5} strokeLinecap="round" strokeDasharray={running ? undefined : "2.2 4.08"} stroke={running ? colors.line : colors.fgMuted} />
        {running && <Path d="M10 2a8 8 0 0 1 8 8" strokeWidth={2} strokeLinecap="round" stroke={colorOf(colors, "link")} />}
      </Svg>
    </Animated.View>
  );
}

export type StatusMarkProps = Omit<BoxProps, "children" | "size"> & {
  status: WorkStatus;
  /** Read by screen readers. Leave it out when the state is written next to the mark. */
  label?: string;
  size?: number;
};

/** A small round mark for the state of a step, a task or a run. */
export function StatusMark({ status, label, size = 20, ...props }: StatusMarkProps) {
  const ring = status === "pending" || status === "running";
  const [color, bg] = STATUS_COLORS[status];
  return (
    <Box align="center" justify="center" size={size} shrink={false} radius="full" bg={ring ? undefined : bg} accessible={Boolean(label)} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...props}>
      {ring ? (
        <Ring size={size} running={status === "running"} />
      ) : (
        <Enter key={status} pop>
          <Icon as={ICONS[status]} size={size * 0.6} color={color} />
        </Enter>
      )}
    </Box>
  );
}
