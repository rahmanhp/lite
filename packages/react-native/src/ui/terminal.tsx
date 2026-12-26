import { TerminalWindowStrokeIcon } from "@liteds/icons-react-native";
import { useRef, type ComponentRef, type ReactNode } from "react";
import { ScrollView } from "react-native";
import { useAnnounce } from "@/lib/announce";
import { Blink } from "@/lib/blink";
import { useColors, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { CopyButton } from "./code-block";
import { Icon } from "./icon";
import { StatusMark } from "./status-mark";
import { Text } from "./text";

const LABELS = {
  title: "Terminal",
  output: "Terminal output",
  copy: "Copy output",
  copied: "Copied",
  running: "Running",
  done: (code: number) => (code === 0 ? "Finished" : `Stopped with exit code ${code}`),
};

export type TerminalEntry = {
  id: string;
  command: string;
  /** What the command printed. Colors written as ANSI codes are shown with Lite colors. */
  output?: string;
  /** 0 when it worked. Leave it out while the command runs. */
  exitCode?: number;
};
export type TerminalProps = Omit<BoxProps, "children"> & {
  /** Header text, such as the folder. */
  title?: string;
  entries: TerminalEntry[];
  /** The sign before a command. */
  prompt?: string;
  labels?: Partial<typeof LABELS>;
};

const COLORS: Record<number, Color> = { 31: "danger", 32: "success", 33: "warning", 34: "link", 35: "link", 36: "info", 90: "fgMuted" };
const CODES = new RegExp(`${String.fromCharCode(27)}\\[([0-9;?]*)([A-Za-z])`, "g");

/** Output with ANSI codes as colored text. */
function ansi(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let color: Color | undefined;
  let bold = false;
  let dim = false;
  let from = 0;
  const push = (to: number) => {
    if (to > from)
      parts.push(
        <Text key={from} mono color={dim ? "fgMuted" : color} weight={bold ? "semibold" : "regular"}>
          {text.slice(from, to)}
        </Text>,
      );
  };
  for (const match of text.matchAll(CODES)) {
    push(match.index);
    from = match.index + match[0].length;
    if (match[2] !== "m") continue;
    for (const code of (match[1] || "0").split(";").map(Number)) {
      if (code === 0) [color, bold, dim] = [undefined, false, false];
      else if (code === 1) bold = true;
      else if (code === 2) dim = true;
      else if (code === 22) [bold, dim] = [false, false];
      else if (code === 39) color = undefined;
      // The bright colors (91 to 96) look the same as the normal ones.
      else color = COLORS[code] ?? COLORS[code - 60] ?? color;
    }
  }
  push(text.length);
  return parts;
}

/** Commands and what they printed. It follows new output until people scroll up. */
export function Terminal({ title, entries, prompt = "$", labels, style, ...props }: TerminalProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const view = useRef<ComponentRef<typeof ScrollView>>(null);
  const following = useRef(true);
  const last = entries[entries.length - 1];
  const running = last !== undefined && last.exitCode === undefined;
  const text = entries.map((entry) => `${prompt} ${entry.command}\n${(entry.output ?? "").replace(CODES, "")}`.trimEnd()).join("\n");
  const state = last && (running ? l.running : l.done(last.exitCode ?? 0));
  useAnnounce(state);
  return (
    <Box radius="card" border bg="surface" aria-label={title ?? l.title} style={[{ overflow: "hidden" }, style]} {...props}>
      <Box row align="center" gap={2} h={44} pl={3} pr={1} style={{ borderBottomWidth: 1, borderColor: colors.line }}>
        <Icon as={TerminalWindowStrokeIcon} size={16} color="fgMuted" />
        <Box flex>
          <Text variant="caption" weight="medium" truncate>
            {title ?? l.title}
          </Text>
        </Box>
        {state && (
          <>
            <StatusMark status={running ? "running" : last.exitCode === 0 ? "done" : "error"} size={16} />
            <Text variant="caption" color="fgMuted">
              {state}
            </Text>
          </>
        )}
        <CopyButton text={text} label={l.copy} copiedLabel={l.copied} />
      </Box>
      <ScrollView
        ref={view}
        nestedScrollEnabled
        aria-label={l.output}
        scrollEventThrottle={32}
        onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
          following.current = contentSize.height - contentOffset.y - layoutMeasurement.height < 24;
        }}
        onContentSizeChange={() => following.current && view.current?.scrollToEnd({ animated: false })}
        style={{ maxHeight: 320 }}
        contentContainerStyle={{ padding: 16, gap: 12 }}
      >
        {entries.map((entry) => (
          <Box key={entry.id} gap={1}>
            <Text variant="code">
              <Text mono color="link">
                {prompt}{" "}
              </Text>
              <Text mono weight="medium">
                {entry.command}
              </Text>
            </Text>
            {entry.output && (
              <Text variant="code" selectable>
                {ansi(entry.output)}
              </Text>
            )}
          </Box>
        ))}
        {running && <Blink style={{ width: 8, height: 16, backgroundColor: colors.fg }} />}
      </ScrollView>
    </Box>
  );
}
