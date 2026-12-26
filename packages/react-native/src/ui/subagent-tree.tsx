import { useState } from "react";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { Pressable } from "./pressable";
import { StatusMark, WORK_STATUS_LABELS, type WorkStatus } from "./status-mark";
import { Text } from "./text";
import { Enter } from "@/lib/enter";
import { useColors } from "@/lib/theme";

const LABELS = { tree: "Agents", status: WORK_STATUS_LABELS, open: "Open", close: "Close" };

export type AgentNode = {
  id: string;
  name: string;
  status?: WorkStatus;
  /** What it was asked to do, or what it does now. */
  task?: string;
  /** How long it has been running, such as "1m 12s". */
  time?: string;
  /** The agents it started. */
  children?: readonly AgentNode[];
};
export type SubagentTreeProps = Omit<BoxProps, "children"> & {
  agents: readonly AgentNode[];
  /** Id of the agent that is shown elsewhere on the screen. */
  value?: string;
  onValueChange?: (id: string) => void;
  /** Ids that start closed. All others are open. */
  defaultClosed?: string[];
  labels?: Partial<typeof LABELS>;
};

/** An agent and the agents it started, with what each of them does. */
export function SubagentTree({ agents, value, onValueChange, defaultClosed = [], labels, ...props }: SubagentTreeProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [closed, setClosed] = useState(() => new Set(defaultClosed));
  const toggle = (id: string) =>
    setClosed((now) => {
      const next = new Set(now);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const line = { borderColor: colors.lineStrong } as const;
  const rows = (list: readonly AgentNode[], level: number) =>
    list.map((agent, i) => {
      const status = agent.status ?? "pending";
      const parent = Boolean(agent.children?.length);
      const open = parent && !closed.has(agent.id);
      return (
        <Enter key={agent.id} style={level > 0 && { paddingStart: 24 }}>
          {level > 0 && (
            // The corner from the line of the parent to this row, and the line on to the next agent.
            <>
              <Box style={[line, { position: "absolute", top: 0, start: 0, height: 22, width: 16, borderBottomWidth: 1, borderStartWidth: 1, borderBottomStartRadius: 8 }]} />
              {i < list.length - 1 && <Box style={[line, { position: "absolute", top: 0, bottom: 0, start: 0, borderStartWidth: 1 }]} />}
            </>
          )}
          <Box row align="center" radius="md" bg={value === agent.id ? "muted" : undefined}>
            <Pressable
              row
              flex
              align="center"
              gap={2.5}
              px={2}
              py={1.5}
              radius="md"
              pressedBg="muted"
              hitSlop={0}
              inert={!onValueChange}
              aria-selected={value === agent.id}
              aria-label={[agent.name, l.status[status], agent.task, agent.time].filter(Boolean).join(", ")}
              onPress={() => onValueChange?.(agent.id)}
              style={{ minHeight: 44 }}
            >
              <StatusMark status={status} />
              <Box flex>
                <Text variant="small" weight="medium" truncate>
                  {agent.name}
                </Text>
                {agent.task && (
                  <Text variant="caption" color={status === "error" ? "danger" : "fgMuted"} truncate>
                    {agent.task}
                  </Text>
                )}
              </Box>
              {agent.time && (
                <Text variant="caption" color="fgMuted" tabular style={{ flexShrink: 0 }}>
                  {agent.time}
                </Text>
              )}
            </Pressable>
            {parent && (
              <Pressable align="center" justify="center" size={36} radius="md" pressedBg="line" aria-expanded={open} aria-label={`${open ? l.close : l.open} ${agent.name}`} onPress={() => toggle(agent.id)}>
                <TurningChevron open={open} />
              </Pressable>
            )}
          </Box>
          {open && <Box ml={4.5}>{rows(agent.children!, level + 1)}</Box>}
        </Enter>
      );
    });
  return (
    <Box radius="card" border bg="bg" p={2} aria-label={l.tree} {...props}>
      {rows(agents, 0)}
    </Box>
  );
}
