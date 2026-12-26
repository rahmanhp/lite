import { CheckStrokeIcon, FileCodeStrokeIcon } from "@liteds/icons-react-native";
import { Fragment, useMemo, useState } from "react";
import { useAnnounce } from "@/lib/announce";
import { diff, fold, type DiffLine } from "@/lib/diff";
import { alpha, useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  added: (count: number) => (count === 1 ? "1 line added" : `${count} lines added`),
  removed: (count: number) => (count === 1 ? "1 line removed" : `${count} lines removed`),
  /** Read before a changed line. */
  add: "Added",
  remove: "Removed",
  hidden: (count: number) => (count === 1 ? "Show 1 line without changes" : `Show ${count} lines without changes`),
  accept: "Accept",
  reject: "Reject",
  accepted: "Accepted",
  rejected: "Rejected",
  same: "No changes",
};

export type DiffViewerProps = Omit<BoxProps, "children"> & {
  /** Path of the file. */
  name: string;
  before: string;
  after: string;
  /** Lines without changes that stay visible around a change. */
  context?: number;
  /** Shows Accept and Reject. After an answer, the header says which one. */
  status?: "waiting" | "accepted" | "rejected";
  onAccept?: () => void;
  onReject?: () => void;
  labels?: Partial<typeof LABELS>;
};

const ROW = { same: undefined, add: "successSubtle", remove: "dangerSubtle" } as const;
const SIGN = { same: " ", add: "+", remove: "−" };

function Row({ line, labels: l }: { line: DiffLine; labels: typeof LABELS }) {
  const colors = useColors();
  const tone = line.kind === "add" ? "success" : "danger";
  const [from, to] = line.mark ?? [0, 0];
  return (
    <Box row bg={ROW[line.kind]} accessible aria-label={line.kind === "same" ? line.text : `${l[line.kind]}, ${line.text}`}>
      <Text variant="caption" color="fgMuted" tabular align="right" allowFontScaling={false} style={{ width: 34, lineHeight: 20 }}>
        {line.new ?? line.old}
      </Text>
      <Text variant="code" color={line.kind === "same" ? "fgMuted" : tone} align="center" style={{ width: 22 }}>
        {SIGN[line.kind]}
      </Text>
      <Box flex pr={3}>
        <Text variant="code">
          {from === to ? (
            line.text || " "
          ) : (
            <>
              {line.text.slice(0, from)}
              <Text style={{ backgroundColor: alpha(colors[tone], 0.2) }}>{line.text.slice(from, to)}</Text>
              {line.text.slice(to)}
            </>
          )}
        </Text>
      </Box>
    </Box>
  );
}

/** What changed in a file, line by line, with a way to accept or reject it. */
export function DiffViewer({ name, before, after, context = 3, status, onAccept, onReject, labels, style, ...props }: DiffViewerProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const lines = useMemo(() => diff(before, after), [before, after]);
  const parts = useMemo(() => fold(lines, context), [lines, context]);
  const [open, setOpen] = useState<number[]>([]);
  const added = lines.filter((line) => line.kind === "add").length;
  const removed = lines.filter((line) => line.kind === "remove").length;
  const answer = status && status !== "waiting" ? l[status] : undefined;
  useAnnounce(answer);
  return (
    <Box radius="card" border bg="bg" style={[{ overflow: "hidden" }, style]} {...props}>
      <Box row align="center" gap={2} bg="surface" pl={3} pr={2} py={1} style={{ minHeight: 44, borderBottomWidth: 1, borderColor: colors.line }}>
        <Icon as={FileCodeStrokeIcon} size={16} color="fgMuted" />
        <Box shrink>
          <Text variant="caption" mono numberOfLines={1} ellipsizeMode="head">
            {name}
          </Text>
        </Box>
        <Text variant="caption" mono weight="medium" color="success" aria-label={l.added(added)}>
          +{added}
        </Text>
        <Text variant="caption" mono weight="medium" color="danger" aria-label={l.removed(removed)}>
          −{removed}
        </Text>
        <Box row align="center" gap={1.5} style={{ marginStart: "auto" }}>
          {status === "waiting" && (
            <>
              <Button size="sm" variant="ghost" onPress={onReject}>
                {l.reject}
              </Button>
              <Button size="sm" onPress={onAccept}>
                {l.accept}
              </Button>
            </>
          )}
          {status === "accepted" && <Icon as={CheckStrokeIcon} size={14} color="success" />}
          {answer && (
            <Text variant="caption" weight="medium" color={status === "accepted" ? "success" : "fgMuted"}>
              {answer}
            </Text>
          )}
        </Box>
      </Box>
      {added + removed === 0 ? (
        <Box px={4} py={6}>
          <Text variant="small" color="fgMuted" align="center">
            {l.same}
          </Text>
        </Box>
      ) : (
        parts.map((part) => (
          <Fragment key={part.from}>
            {part.hidden && !open.includes(part.from) ? (
              <Pressable align="center" justify="center" h={36} bg="surface" pressedBg="muted" onPress={() => setOpen([...open, part.from])}>
                <Text variant="caption" color="fgMuted">
                  {l.hidden(part.lines.length)}
                </Text>
              </Pressable>
            ) : (
              part.lines.map((line) => <Row key={`${line.old}-${line.new}`} line={line} labels={l} />)
            )}
          </Fragment>
        ))
      )}
    </Box>
  );
}
