import { BrainStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { Collapse } from "@/lib/collapse";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Spinner } from "./spinner";
import { Text } from "./text";

const LABELS = {
  thinking: "Thinking",
  /** Without `seconds`, the label only says that it is done. */
  done: (seconds?: number) => (seconds === undefined ? "Thought about it" : seconds === 1 ? "Thought for 1 second" : `Thought for ${seconds} seconds`),
};

export type ReasoningProps = BoxProps & {
  status?: "thinking" | "done";
  /** Time shown in the label once it is done. */
  seconds?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Open while it thinks. It closes by itself when it is done, unless people used the header. */
  defaultOpen?: boolean;
  labels?: Partial<typeof LABELS>;
  /** A summary of the steps. Without it the header is plain text. */
  children?: ReactNode;
};

/** A quiet line that says the assistant is thinking, then how long it took, and opens the steps. */
export function Reasoning({ status = "done", seconds, open, onOpenChange, defaultOpen = false, labels, children, ...props }: ReasoningProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const thinking = status === "thinking";
  const [choice, setChoice] = useState<boolean | null>(null);
  const isOpen = open ?? choice ?? (thinking && defaultOpen);
  useAnnounce(thinking ? l.thinking : undefined);
  const header = (
    <>
      {thinking ? <Spinner size={16} color="fgMuted" /> : <Icon as={BrainStrokeIcon} size={18} color="fgMuted" />}
      <Text variant="small" color="fgMuted">
        {thinking ? l.thinking : l.done(seconds)}
      </Text>
    </>
  );
  return (
    <Box {...props}>
      {children ? (
        <Pressable
          row
          align="center"
          self="start"
          gap={2}
          h={32}
          aria-expanded={isOpen}
          onPress={() => {
            setChoice(!isOpen);
            onOpenChange?.(!isOpen);
          }}
        >
          {header}
          <TurningChevron open={isOpen} size={14} />
        </Pressable>
      ) : (
        <Box row align="center" gap={2} h={32}>
          {header}
        </Box>
      )}
      <Collapse open={isOpen && Boolean(children)}>
        <Box gap={2.5} mt={2} pl={4} style={{ borderStartWidth: 2, borderColor: colors.line }}>
          {content(children, { variant: "small" }, colors.fgMuted)}
        </Box>
      </Collapse>
    </Box>
  );
}
