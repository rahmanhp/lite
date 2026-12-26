/** @jsxImportSource preact */
import { arrowClockwiseStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { RunTimeline } from "@/components/ui/run-timeline/preact";
import type { RunSpan } from "@/components/ui/run-timeline/run-timeline";
import { SubagentTree } from "@/components/ui/subagent-tree/preact";
import type { AgentNode } from "@/components/ui/subagent-tree/subagent-tree";
import { createIcon } from "@/lib/icon";

const ArrowClockwiseStrokeIcon = createIcon(arrowClockwiseStrokeIcon);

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
    { id: "query", agent: "data", name: "Read the sales table", kind: "tool", start: 3100, end: 9400, depth: 1, details: "4,812 rows from 14 to 20 December" },
    { id: "sum", agent: "data", name: "Add up by city", kind: "model", start: 9400, end: 11800, depth: 1, details: "6,300 tokens in, 210 out" },
    { id: "chart", agent: "chart", name: "Chart maker", kind: "agent", start: 11800, end: 16500, details: "Started by Report writer" },
    { id: "draw", agent: "chart", name: "Draw the chart", kind: "tool", start: 12300, end: 16500, depth: 1, error: true, details: "The image service did not answer within 4 seconds" },
    { id: "write", agent: "lead", name: "Write the report", kind: "model", start: 16500, end: 24000, details: "8,900 tokens in, 1,370 out. A table took the place of the chart." },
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
    <div className="w-full max-w-240 @container">
      <div className="overflow-hidden rounded-lg border border-line bg-bg">
        <header className="flex flex-wrap items-start justify-between gap-4 p-4 @sm:p-5">
          <div className="min-w-0">
            <h2 className="text-h5 font-semibold">{content.title}</h2>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-caption text-fg-muted">
              <Badge variant="warning">{content.status}</Badge>
              {content.when}
            </p>
          </div>
          <Button size="sm" variant="secondary">
            <ArrowClockwiseStrokeIcon aria-hidden="true" />
            {content.again}
          </Button>
        </header>
        <dl className="grid grid-cols-2 gap-px border-y border-line bg-line @min-[30rem]:grid-cols-4">
          {content.facts.map((fact) => (
            <div key={fact.label} className="bg-bg px-4 py-3 @sm:px-5">
              <dt className="text-caption text-fg-muted">{fact.label}</dt>
              <dd className="text-small font-semibold tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid @md:grid-cols-[16rem_1fr]">
          <section aria-labelledby="run-trace-agents" className="border-b border-line p-4 @md:border-r @md:border-b-0">
            <h3 id="run-trace-agents" className="mb-2 text-caption font-medium text-fg-muted">
              {content.agents}
            </h3>
            <SubagentTree agents={content.tree} value={agent} onValueChange={setAgent} />
          </section>
          <section aria-labelledby="run-trace-steps" className="min-w-0 p-4">
            <h3 id="run-trace-steps" className="mb-2 text-caption font-medium text-fg-muted">
              {content.steps}
            </h3>
            <RunTimeline spans={content.spans.filter((span) => ids.includes(span.agent))} />
          </section>
        </div>
      </div>
    </div>
  );
}
