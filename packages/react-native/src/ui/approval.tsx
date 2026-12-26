import { CancelStrokeIcon, CheckStrokeIcon, ShieldCheckStrokeIcon } from "@liteds/icons-react-native";
import { useAnnounce } from "@/lib/announce";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Text } from "./text";

const LABELS = { once: "Allow once", always: "Always allow", deny: "Do not allow", approved: "Allowed", denied: "Not allowed" };

export type ApprovalProps = Omit<BoxProps, "children"> & {
  /** The action as a short question, such as "Send this email?". */
  title: string;
  /** Who or what it touches, and if it can be undone. */
  details?: string;
  /** Hides the buttons after an answer. */
  status?: "waiting" | "approved" | "denied";
  /** The line after an answer, such as "Allowed once, at 9:41". */
  result?: string;
  onAllow?: (scope: "once" | "always") => void;
  onDeny?: () => void;
  /** Set to false for actions that need a yes every time, such as a payment. */
  allowAlways?: boolean;
  labels?: Partial<typeof LABELS>;
};

const TILES = {
  waiting: ["warningSubtle", "warning", ShieldCheckStrokeIcon],
  approved: ["successSubtle", "success", CheckStrokeIcon],
  denied: ["muted", "fgMuted", CancelStrokeIcon],
} as const;

/** A yes or no before the assistant does something that matters. After the answer the card says what was chosen. */
export function Approval({ title, details, status = "waiting", result, onAllow, onDeny, allowAlways = true, labels, ...props }: ApprovalProps) {
  const l = { ...LABELS, ...labels };
  const waiting = status === "waiting";
  const [bg, color, Glyph] = TILES[status];
  const line = waiting ? details : (result ?? l[status]);
  useAnnounce([title, line].filter(Boolean).join(", "));
  return (
    <Box gap={3} p={4} radius="card" border bg="bg" role="group" aria-label={title} {...props}>
      <Box row align={waiting ? "start" : "center"} gap={3}>
        <Tile bg={bg} color={color} iconSize={18}>
          <Glyph />
        </Tile>
        <Box flex gap={0.5}>
          <Text variant="small" weight="medium">
            {title}
          </Text>
          {line && (
            <Text variant="caption" color="fgMuted">
              {line}
            </Text>
          )}
        </Box>
      </Box>
      {waiting && (
        <Box row wrap justify="end" gap={2}>
          <Button size="sm" variant="ghost" onPress={onDeny}>
            {l.deny}
          </Button>
          {allowAlways && (
            <Button size="sm" variant="secondary" onPress={() => onAllow?.("always")}>
              {l.always}
            </Button>
          )}
          <Button size="sm" onPress={() => onAllow?.("once")}>
            {l.once}
          </Button>
        </Box>
      )}
    </Box>
  );
}
