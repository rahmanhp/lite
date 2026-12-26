import { WarningCircleStrokeIcon } from "@liteds/icons-react-native";
import { useMemo, useState } from "react";
import { ScrollView } from "react-native";
import { parseStack, type StackFrame } from "@/lib/stack";
import { useColors } from "@/lib/theme";
import { Tile } from "@/lib/tile";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { CopyButton } from "./code-block";
import { Pressable } from "./pressable";
import { Text } from "./text";

export { parseStack, type StackFrame };

const LABELS = {
  frames: "Where it happened",
  /** The button for the frames of packages and the runtime. */
  library: (count: number) => (count === 1 ? "1 library call" : `${count} library calls`),
  anonymous: "anonymous",
  copy: "Copy error",
  copied: "Copied",
  open: (place: string) => `Open ${place}`,
};

export type StackExcerpt = {
  /** Number of the first line. */
  start: number;
  code: string;
  /** The line that failed. */
  line: number;
};
export type StackTraceProps = Omit<BoxProps, "children"> & {
  /** The `stack` of an error. */
  stack: string;
  /** The code around the place that failed. */
  excerpt?: StackExcerpt;
  /** Makes the places of your own code buttons. */
  onOpen?: (frame: StackFrame) => void;
  labels?: Partial<typeof LABELS>;
};

/** An error with the place in your code first. Calls inside packages are folded. */
export function StackTrace({ stack, excerpt, onOpen, labels, style, ...props }: StackTraceProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const { name, message, frames } = useMemo(() => parseStack(stack), [stack]);
  const [open, setOpen] = useState<number[]>([]);
  // Library calls next to each other become one row.
  const groups = frames.reduce<{ from: number; library: boolean; frames: StackFrame[] }[]>((list, frame, i) => {
    const last = list[list.length - 1];
    if (last && last.library === Boolean(frame.library)) last.frames.push(frame);
    else list.push({ from: i, library: Boolean(frame.library), frames: [frame] });
    return list;
  }, []);
  const line = { borderTopWidth: 1, borderColor: colors.line };
  const renderFrame = (frame: StackFrame, i: number) => {
    const place = `${frame.file.split("/").pop()}${frame.line ? `:${frame.line}` : ""}`;
    const press = !frame.library && onOpen;
    return (
      <Pressable key={i} px={4} py={1.5} pressedBg="surface" hitSlop={0} inert={!press} aria-label={press ? l.open(place) : undefined} onPress={() => onOpen?.(frame)} style={{ minHeight: press ? 44 : undefined, justifyContent: "center" }}>
        <Text variant="caption" mono weight={frame.library ? "regular" : "medium"} color={frame.library ? "fgMuted" : "fg"}>
          {frame.name ?? l.anonymous}
        </Text>
        <Text variant="caption" mono color={press ? "link" : "fgMuted"}>
          {[frame.file, frame.line, frame.column].filter((part) => part !== undefined).join(":")}
        </Text>
      </Pressable>
    );
  };
  return (
    <Box radius="card" border bg="bg" aria-label={name} style={[{ overflow: "hidden" }, style]} {...props}>
      <Box row align="start" gap={3} py={3} pl={4} pr={2}>
        <Tile bg="dangerSubtle" color="danger" iconSize={18}>
          <WarningCircleStrokeIcon />
        </Tile>
        <Box flex gap={0.5}>
          <Text variant="caption" weight="medium" color="danger">
            {name}
          </Text>
          <Text variant="small" weight="medium" selectable>
            {message}
          </Text>
        </Box>
        <CopyButton text={stack} label={l.copy} copiedLabel={l.copied} />
      </Box>
      {excerpt && (
        <ScrollView horizontal style={[line, { backgroundColor: colors.surface }]} contentContainerStyle={{ paddingVertical: 8, minWidth: "100%" }}>
          <Box flex>
            {excerpt.code.split("\n").map((text, i) => {
              const failed = excerpt.start + i === excerpt.line;
              return (
                <Box key={i} row pr={4} bg={failed ? "dangerSubtle" : undefined}>
                  <Box w={48} pr={3} style={{ borderStartWidth: 2, borderColor: failed ? colors.danger : "transparent" }}>
                    <Text variant="caption" tabular align="right" color={failed ? "danger" : "fgMuted"} style={{ lineHeight: 20 }}>
                      {excerpt.start + i}
                    </Text>
                  </Box>
                  <Text variant="code">{text || " "}</Text>
                </Box>
              );
            })}
          </Box>
        </ScrollView>
      )}
      {frames.length > 0 && (
        <Box py={1.5} aria-label={l.frames} style={line}>
          {groups.map((group) => {
            if (!group.library) return group.frames.map((frame, i) => renderFrame(frame, group.from + i));
            const shown = open.includes(group.from);
            return (
              <Box key={group.from}>
                <Pressable row align="center" gap={1.5} px={4} h={36} pressedBg="surface" aria-expanded={shown} onPress={() => setOpen(shown ? open.filter((from) => from !== group.from) : [...open, group.from])}>
                  <Text variant="caption" color="fgMuted">
                    {l.library(group.frames.length)}
                  </Text>
                  <TurningChevron open={shown} size={12} />
                </Pressable>
                {shown && group.frames.map((frame, i) => renderFrame(frame, group.from + i))}
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
