import { ArrowClockwiseStrokeIcon, CheckStrokeIcon, CopyStrokeIcon, ThumbDownStrokeIcon, ThumbUpStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { Box, type BoxProps } from "./box";
import { useCopy } from "./code-block";
import { IconButton } from "./icon-button";

export type MessageRating = "good" | "bad" | null;
const LABELS = { actions: "Message actions", copy: "Copy", copied: "Copied", good: "Good reply", bad: "Bad reply", retry: "Try again" };

export type MessageActionsProps = BoxProps & {
  /** What Copy puts on the clipboard. Shows Copy when set. */
  text?: string;
  /** Copies in your own way instead of with `expo-clipboard`. */
  onCopy?: (text: string) => void;
  rating?: MessageRating;
  /** Shows Good and Bad when set. A second tap on the chosen one gives `null`. */
  onRatingChange?: (rating: MessageRating) => void;
  /** Shows Try again when set. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
  /** More controls at the end of the row, such as BranchSwitcher. */
  children?: ReactNode;
};

/** Copy, rate or retry a reply. */
export function MessageActions({ text, onCopy, rating = null, onRatingChange, onRetry, labels, children, ...props }: MessageActionsProps) {
  const l = { ...LABELS, ...labels };
  const [copied, copy] = useCopy(l.copied, onCopy);
  const rate = (value: "good" | "bad") => {
    const on = rating === value;
    return { "aria-pressed": on, "aria-selected": on, bg: on ? "primarySubtle" : undefined, color: on ? "link" : "fgMuted", onPress: () => onRatingChange?.(on ? null : value) } as const;
  };
  return (
    <Box row align="center" self="start" gap={0.5} ml={-2} role="toolbar" aria-label={l.actions} {...props}>
      {text !== undefined && (
        <IconButton size="sm" aria-label={copied ? l.copied : l.copy} color={copied ? "success" : "fgMuted"} onPress={() => void copy(text)}>
          {copied ? <CheckStrokeIcon /> : <CopyStrokeIcon />}
        </IconButton>
      )}
      {onRatingChange && (
        <>
          <IconButton size="sm" aria-label={l.good} {...rate("good")}>
            <ThumbUpStrokeIcon />
          </IconButton>
          <IconButton size="sm" aria-label={l.bad} {...rate("bad")}>
            <ThumbDownStrokeIcon />
          </IconButton>
        </>
      )}
      {onRetry && (
        <IconButton size="sm" aria-label={l.retry} color="fgMuted" onPress={onRetry}>
          <ArrowClockwiseStrokeIcon />
        </IconButton>
      )}
      {children}
    </Box>
  );
}
