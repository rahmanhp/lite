import { BrainStrokeIcon, HandPalmStrokeIcon, RobotStrokeIcon, WrenchStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { Blink } from "@/lib/blink";
import { Collapse } from "@/lib/collapse";
import { content } from "@/lib/content";
import { formatDuration } from "@/lib/format";
import { colorOf, useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

export type RunKind = "model" | "tool" | "agent" | "wait";
const LABELS = {
  run: "Run timeline",
  kinds: { model: "Model", tool: "Tool", agent: "Agent", wait: "Waiting for you" } as Record<RunKind, string>,
  running: "running",
  failed: "failed",
  total: "Total",
};

export type RunSpan = {
  id: string;
  name: string;
  kind?: RunKind;
  /** Milliseconds from the start of the run. */
  start: number;
  /** Leave it out while it runs. */
  end?: number;
  /** 1 for a step inside the step above it, 2 for one inside that. */
  depth?: number;
  error?: boolean;
  /** Shown under the row when it is open: tokens, input, output. */
  details?: ReactNode;
};
export type RunTimelineProps = Omit<BoxProps, "children"> & {
  spans: RunSpan[];
  /** How long the run has taken so far, in milliseconds. Needed while a step has no end. */
  now?: number;
  labels?: Partial<typeof LABELS>;
};

const KINDS = {
  model: ["primary", "link", BrainStrokeIcon],
  tool: ["info", "info", WrenchStrokeIcon],
  agent: ["success", "success", RobotStrokeIcon],
  wait: ["warning", "warning", HandPalmStrokeIcon],
} as const;

/** Round times for about four lines on the axis. */
function ticks(total: number) {
  const raw = total / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= raw) ?? raw;
  const list: number[] = [];
  for (let at = 0; at < total; at += step) list.push(at);
  return list;
}

/** Every step of a run on one time axis: what took long, what ran at the same time, what failed. */
export function RunTimeline({ spans, now, labels, ...props }: RunTimelineProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [open, setOpen] = useState<string | null>(null);
  const total = Math.max(1, now ?? 0, ...spans.map((span) => span.end ?? span.start));
  const at = (ms: number) => `${(ms / total) * 100}%` as const;
  const kinds = (Object.keys(KINDS) as RunKind[]).filter((kind) => spans.some((span) => (span.kind ?? "tool") === kind));
  const axis = ticks(total);
  return (
    <Box radius="card" border bg="bg" aria-label={l.run} {...props}>
      <Box row wrap align="center" gapX={4} gapY={1.5} px={4} py={3} style={{ borderBottomWidth: 1, borderColor: colors.line }}>
        {kinds.map((kind) => (
          <Box key={kind} row align="center" gap={1.5}>
            <Box size={8} radius="full" bg={KINDS[kind][0]} />
            <Text variant="caption" color="fgMuted">
              {l.kinds[kind]}
            </Text>
          </Box>
        ))}
        <Text variant="caption" color="fgMuted" style={{ marginStart: "auto" }}>
          {l.total}{" "}
          <Text weight="medium" color="fg" tabular>
            {formatDuration(total)}
          </Text>
        </Text>
      </Box>
      <Box px={2} pb={2}>
        <Box mx={2} mt={2} h={16} aria-hidden>
          {axis.map((ms) => (
            <Text key={ms} variant="captionSm" color="fgMuted" tabular style={{ position: "absolute", left: at(ms) }}>
              {ms === 0 ? "0" : formatDuration(ms)}
            </Text>
          ))}
        </Box>
        {spans.map((span) => {
          const kind = span.kind ?? "tool";
          const [bar, tone, glyph] = KINDS[kind];
          const running = span.end === undefined;
          const time = formatDuration((span.end ?? total) - span.start);
          const shown = open === span.id;
          const fill = { flex: 1, borderRadius: 4, backgroundColor: colorOf(colors, span.error ? "danger" : bar) };
          return (
            <Box key={span.id}>
              <Pressable
                gap={1.5}
                px={2}
                py={1.5}
                radius="md"
                pressedBg="surface"
                bg={shown ? "surface" : undefined}
                hitSlop={0}
                inert={!span.details}
                aria-expanded={span.details ? shown : undefined}
                aria-label={[span.name, l.kinds[kind], running && l.running, span.error && l.failed, time].filter(Boolean).join(", ")}
                onPress={() => setOpen(shown ? null : span.id)}
                style={{ minHeight: 44 }}
              >
                <Box row align="center" gap={2} pl={(span.depth ?? 0) * 3.5}>
                  <Icon as={glyph} size={16} color={span.error ? "danger" : tone} />
                  <Box flex>
                    <Text variant="small" truncate>
                      {span.name}
                    </Text>
                  </Box>
                  <Text variant="caption" color={span.error ? "danger" : "fgMuted"} tabular>
                    {time}
                  </Text>
                </Box>
                <Box h={12}>
                  {axis.map((ms) => (
                    <Box key={ms} bg="line" style={{ position: "absolute", top: -4, bottom: -4, width: 1, left: at(ms) }} />
                  ))}
                  <Box style={{ position: "absolute", top: 0, bottom: 0, minWidth: 4, left: at(span.start), width: at((span.end ?? total) - span.start) }}>
                    {running ? <Blink low={0.45} ms={900} style={fill} /> : <Box style={fill} />}
                  </Box>
                </Box>
              </Pressable>
              {span.details && (
                <Collapse open={shown}>
                  <Box mx={2} mt={1} mb={2} px={3} py={2.5} radius="md" bg="surface">
                    {content(span.details, { variant: "caption" }, colors.fgMuted)}
                  </Box>
                </Collapse>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
