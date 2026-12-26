import { SparkleStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { content } from "@/lib/content";
import { Enter } from "@/lib/enter";
import { useLoop } from "@/lib/motion";
import { useColors } from "@/lib/theme";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Text } from "./text";

const LABELS = {
  user: "You",
  assistant: "Assistant",
  error: "The reply stopped before it was finished.",
  retry: "Try again",
};

/** The mark of the assistant: 28 next to a message, 44 in a welcome. */
export const AssistantMark = ({ size = 28, children }: { size?: number; children?: ReactNode }) => (
  <Tile size={size} iconSize={Math.round(size * 0.57)} radius="full" bg="primarySubtle" color="link">
    {children ?? <SparkleStrokeIcon />}
  </Tile>
);

function Cursor() {
  const colors = useColors();
  const beat = useLoop(true, 800, { back: true });
  const pulse = useAnimatedStyle(() => ({ opacity: 1 - 0.7 * beat.value }));
  return <Animated.View aria-hidden style={[{ width: 9, height: 9, borderRadius: 5, backgroundColor: colors.fg }, pulse]} />;
}

export type MessageProps = BoxProps & {
  /** Who is speaking. */
  from?: "user" | "assistant";
  /** `writing` shows a round cursor, `error` shows what went wrong and Try again. */
  status?: "done" | "writing" | "error";
  /** Row under a finished reply, such as MessageActions. */
  actions?: ReactNode;
  /** What went wrong, in words. */
  error?: ReactNode;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  /** Replaces the mark of the assistant, such as an Avatar. */
  mark?: ReactNode;
  labels?: Partial<typeof LABELS>;
};

/** One turn of a conversation. People get a bubble at the end side, the assistant the full width. */
export function Message({ from = "assistant", status = "done", actions, error, onRetry, mark, labels, children, ...props }: MessageProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  if (from === "user") {
    return (
      <Enter>
        <Box align="end" {...props}>
          <Box bg="muted" radius={20} px={3.5} py={2.5} gap={2} style={{ maxWidth: "82%" }} accessible={typeof children === "string"} aria-label={typeof children === "string" ? `${l.user}: ${children}` : undefined}>
            {content(children, { variant: "body" }, colors.fg)}
          </Box>
        </Box>
      </Enter>
    );
  }
  const writing = status === "writing";
  return (
    <Enter>
      <Box row gap={3} aria-busy={writing || undefined} {...props}>
        {mark ?? <AssistantMark />}
        <Box flex gap={2} pt={0.5}>
          {children !== undefined && children !== null && (
            <Box gap={3} align="stretch">
              {content(children, { variant: "body", selectable: true }, colors.fg)}
            </Box>
          )}
          {writing && <Cursor />}
          {status === "error" && (
            <>
              <Text role="alert">{error ?? l.error}</Text>
              {onRetry && (
                <Button size="sm" variant="secondary" self="start" onPress={onRetry}>
                  {l.retry}
                </Button>
              )}
            </>
          )}
          {status === "done" && actions}
        </Box>
      </Box>
    </Enter>
  );
}
