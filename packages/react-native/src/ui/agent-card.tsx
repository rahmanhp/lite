import { RobotStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { Blink } from "@/lib/blink";
import { content } from "@/lib/content";
import { colorOf, useColors } from "@/lib/theme";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { STATUS_COLORS, type WorkStatus } from "./status-mark";
import { Text } from "./text";

const LABELS = {
  status: { pending: "Idle", running: "Working", waiting: "Needs you", done: "Done", error: "Failed", skipped: "Stopped" } as Record<WorkStatus, string>,
  tools: "Tools",
};

export type AgentCardProps = Omit<BoxProps, "children" | "role"> & {
  name: string;
  /** What this agent is for, in one line. */
  role?: ReactNode;
  /** An icon or an image. A robot when left out. */
  icon?: ReactNode;
  status?: WorkStatus;
  /** What it does right now, or what came out. */
  activity?: ReactNode;
  /** The tools it can use. */
  tools?: string[];
  /** Small facts in the footer, such as the model, the time and the cost. */
  facts?: { label: string; value: ReactNode }[];
  /** Buttons, such as Open or Stop. */
  actions?: ReactNode;
  labels?: Partial<typeof LABELS>;
};

/** An agent at a glance: what it is for, what it does now, and what it can use. */
export function AgentCard({ name, role, icon, status = "pending", activity, tools = [], facts = [], actions, labels, ...props }: AgentCardProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [color, bg] = STATUS_COLORS[status];
  const dot = { width: 6, height: 6, borderRadius: 3, backgroundColor: colorOf(colors, color) };
  useAnnounce(`${name}, ${l.status[status]}`);
  return (
    <Box gap={3} p={4} radius="card" border bg="bg" {...props}>
      <Box row align="start" gap={3}>
        <Tile size={40} color="fg">
          {icon ?? <RobotStrokeIcon />}
        </Tile>
        <Box flex gap={0.5}>
          <Text variant="small" weight="medium" truncate>
            {name}
          </Text>
          {content(role, { variant: "caption" }, colors.fgMuted)}
        </Box>
        <Box row align="center" gap={1.5} px={2} radius="full" bg={bg} style={{ minHeight: 24 }}>
          {status === "running" ? <Blink low={0.3} style={dot} /> : <Box style={dot} />}
          <Text variant="caption" weight="medium" color={color}>
            {l.status[status]}
          </Text>
        </Box>
      </Box>
      {content(activity, { variant: "small" }, status === "error" ? colors.danger : colors.fgMuted)}
      {tools.length > 0 && (
        <Box row wrap gap={1.5} aria-label={l.tools}>
          {tools.map((tool) => (
            <Box key={tool} radius="sm" bg="muted" px={1.5} py={0.5}>
              <Text variant="caption" color="fgMuted">
                {tool}
              </Text>
            </Box>
          ))}
        </Box>
      )}
      {(facts.length > 0 || actions) && (
        <Box row wrap align="center" gapX={5} gapY={3} pt={3} style={{ borderTopWidth: 1, borderColor: colors.line }}>
          {facts.map((fact) => (
            <Box key={fact.label} accessible>
              <Text variant="caption" color="fgMuted">
                {fact.label}
              </Text>
              {content(fact.value, { variant: "caption", weight: "medium", tabular: true }, colors.fg)}
            </Box>
          ))}
          {actions && (
            <Box row align="center" gap={2} style={{ marginStart: "auto" }}>
              {actions}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
