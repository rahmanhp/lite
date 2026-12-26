import { ArrowCounterClockwiseStrokeIcon, BookmarkStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { useState, type ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { content } from "@/lib/content";
import { Enter } from "@/lib/enter";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  restore: "Restore",
  /** The question after the first press. */
  question: "Go back to this point?",
  confirm: "Go back",
  cancel: "Cancel",
  restored: "Restored",
};

export type CheckpointProps = Omit<BoxProps, "children"> & {
  /** What was saved, such as "Before the new header". */
  title: string;
  /** When it was saved, or what changed since, such as "9:41". */
  details?: ReactNode;
  /** Shows Restore when set. Called after the question is answered with yes. */
  onRestore?: () => void;
  /** This is where the conversation is now, after going back to it. */
  restored?: boolean;
  /** What is lost, asked before going back. */
  warning?: ReactNode;
  labels?: Partial<typeof LABELS>;
};

/** A saved point in the conversation, with a way back to it. */
export function Checkpoint({ title, details, onRestore, restored = false, warning, labels, ...props }: CheckpointProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [asking, setAsking] = useState(false);
  useAnnounce(restored ? `${title}, ${l.restored}` : asking ? l.question : undefined);
  const line = <Box flex h={1} bg="line" aria-hidden style={{ minWidth: 12 }} />;
  return (
    <Box align="center" gap={2} self="stretch" role="group" aria-label={title} {...props}>
      <Box row align="center" gap={2.5} self="stretch">
        {line}
        <Box row align="center" gap={2} shrink>
          <Icon as={BookmarkStrokeIcon} size={16} color={restored ? "link" : "fgMuted"} />
          <Text variant="caption" weight="medium" truncate>
            {title}
          </Text>
          {content(details, { variant: "caption", style: { flexShrink: 0 } }, colors.fgMuted)}
        </Box>
        {restored ? (
          <Enter pop>
            <Box radius="full" bg="primarySubtle" px={2} py={0.5}>
              <Text variant="caption" weight="medium" color="link">
                {l.restored}
              </Text>
            </Box>
          </Enter>
        ) : (
          onRestore &&
          !asking && (
            <Pressable row align="center" gap={1.5} h={32} px={2} radius="md" pressedBg="muted" onPress={() => setAsking(true)}>
              <Icon as={ArrowCounterClockwiseStrokeIcon} size={16} />
              <Text variant="caption" weight="medium">
                {l.restore}
              </Text>
            </Pressable>
          )
        )}
        {line}
      </Box>
      {asking && !restored && (
        <Enter pop style={{ alignSelf: "stretch" }}>
          <Box gap={3} p={4} radius="card" border bg="bg" style={{ boxShadow: shadow.md }}>
            <Box gap={0.5}>
              <Text variant="small" weight="medium">
                {l.question}
              </Text>
              {content(warning, { variant: "caption" }, colors.fgMuted)}
            </Box>
            <Box row justify="end" gap={2}>
              <Button size="sm" variant="ghost" onPress={() => setAsking(false)}>
                {l.cancel}
              </Button>
              <Button
                size="sm"
                onPress={() => {
                  setAsking(false);
                  onRestore?.();
                }}
              >
                {l.confirm}
              </Button>
            </Box>
          </Box>
        </Enter>
      )}
    </Box>
  );
}
