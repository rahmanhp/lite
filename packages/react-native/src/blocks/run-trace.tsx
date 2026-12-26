import { ArrowClockwiseStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { RunTimeline, type RunSpan } from "@/components/ui/run-timeline";
import { SubagentTree, type AgentNode } from "@/components/ui/subagent-tree";
import { Text } from "@/components/ui/text";

type Step = RunSpan & { agent: string };

/** Example content: replace it with your own. */
const content = {
  title: "Weekly sales report",
  when: "Today, 9:00",
  status: "Done, 1 step failed",
  again: "Run again",
  facts: [
    { label: "Time", value: "24s" },
    { label: "Steps", value: "7" },
    { label: "Tokens", value: "18,240" },
    { label: "Cost", value: "$0.06" },
  ],
  agents: "Agents",
  steps: "Steps",
  tree: [
    {
      id: "lead",
      name: "Report writer",
      status: "done",
      time: "24s",
      children: [
        { id: "data", name: "Data reader", status: "done", time: "9s" },
        { id: "chart", name: "Chart maker", status: "error", time: "5s" },
      ],
    },
  ] as AgentNode[],
  spans: [
    { id: "plan", agent: "lead", name: "Plan the report", kind: "model", start: 0, end: 2600, details: "1,120 tokens in, 340 out" },
    { id: "data", agent: "data", name: "Data reader", kind: "agent", start: 2600, end: 11800, details: "Started by Report writer" },
    {
      id: "query",
      agent: "data",
      name: "Read the sales table",
      kind: "tool",
      start: 3100,
      end: 9400,
      depth: 1,
      details: "4,812 rows from 14 to 20 December",
    },
    {
      id: "sum",
      agent: "data",
      name: "Add up by city",
      kind: "model",
      start: 9400,
      end: 11800,
      depth: 1,
      details: "6,300 tokens in, 210 out",
    },
    { id: "chart", agent: "chart", name: "Chart maker", kind: "agent", start: 11800, end: 16500, details: "Started by Report writer" },
    {
      id: "draw",
      agent: "chart",
      name: "Draw the chart",
      kind: "tool",
      start: 12300,
      end: 16500,
      depth: 1,
      error: true,
      details: "The image service did not answer within 4 seconds",
    },
    {
      id: "write",
      agent: "lead",
      name: "Write the report",
      kind: "model",
      start: 16500,
      end: 24000,
      details: "8,900 tokens in, 1,370 out. A table took the place of the chart.",
    },
  ] as Step[],
};

const inside = (agent: AgentNode): string[] => [agent.id, ...(agent.children ?? []).flatMap(inside)];

/** One finished run, step by step: which agent did what, how long it took and what failed. Pick an agent to see only its steps. */
export function RunTrace() {
  const [agent, setAgent] = useState(content.tree[0].id);
  const find = (nodes: readonly AgentNode[]): AgentNode | undefined =>
    nodes.find((node) => node.id === agent) ?? nodes.map((node) => find(node.children ?? [])).find(Boolean);
  const chosen = find(content.tree);
  const ids = chosen ? inside(chosen) : [];
  return (
    <Box w="100%" maxW={960}>
      <Box radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        <Box row wrap align="start" justify="between" gap={4} p={4}>
          <Box shrink>
            <Text variant="h5">{content.title}</Text>
            <Box row mt={1.5} wrap align="center" gap={2}>
              <Badge variant="warning" self="center">
                {content.status}
              </Badge>
              <Text variant="caption" color="fgMuted">
                {content.when}
              </Text>
            </Box>
          </Box>
          <Button size="sm" variant="secondary">
            <ArrowClockwiseStrokeIcon />
            {content.again}
          </Button>
        </Box>
        <Box cols={2} borderTop borderBottom bg="line" /* TODO(port): gap-px */>
          {content.facts.map((fact) => (
            <Box key={fact.label} bg="bg" px={4} py={3}>
              <Text variant="caption" color="fgMuted">
                {fact.label}
              </Text>
              <Text variant="small" weight="semibold" tabular>
                {fact.value}
              </Text>
            </Box>
          ))}
        </Box>
        <Box>
          <Box borderBottom p={4}>
            <Text variant="caption" weight="medium" color="fgMuted" role="heading" style={{ marginBottom: 8 }}>
              {content.agents}
            </Text>
            <SubagentTree agents={content.tree} value={agent} onValueChange={setAgent} />
          </Box>
          <Box shrink p={4}>
            <Text variant="caption" weight="medium" color="fgMuted" role="heading" style={{ marginBottom: 8 }}>
              {content.steps}
            </Text>
            <RunTimeline spans={content.spans.filter((span) => ids.includes(span.agent))} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
