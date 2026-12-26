/** @jsxImportSource preact */
import { envelopeStrokeIcon, fileTextStrokeIcon, magnifyingStrokeIcon, plusStrokeIcon, usersStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { AgentCard } from "@/components/ui/agent-card/preact";
import { Button } from "@/components/ui/button/preact";
import type { WorkStatus } from "@/components/ui/status-mark/status-mark";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";

const EnvelopeStrokeIcon = createIcon(envelopeStrokeIcon);
const MagnifyingStrokeIcon = createIcon(magnifyingStrokeIcon);
const FileTextStrokeIcon = createIcon(fileTextStrokeIcon);
const UsersStrokeIcon = createIcon(usersStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);

type Agent = { id: string; name: string; role: string; status: WorkStatus; activity: string; runs: number; time: string };
/** Example content: replace it with your own. */
const content = {
  title: "Agents",
  lead: "What each one does right now.",
  add: "New agent",
  filter: "Show",
  filters: { all: "All", running: "Working", waiting: "Needs you", pending: "Idle" },
  none: "No agent is in this state.",
  runs: "Runs today",
  time: "Usual time",
  start: "Start",
  startLabel: (name: string) => `Start ${name}`,
  stop: "Stop",
  stopLabel: (name: string) => `Stop ${name}`,
  answer: "Answer",
  answerLabel: (name: string) => `Answer ${name}`,
  started: "Starting a new run",
  stopped: "Stopped by you",
  answered: "Going on with your answer",
  agents: [
    { id: "inbox", name: "Inbox helper", role: "Sorts new mail and drafts answers", status: "running", activity: "Reading 6 new messages", runs: 14, time: "40s" },
    { id: "research", name: "Researcher", role: "Finds facts and names the source", status: "waiting", activity: "Which market first: Jakarta or Surabaya?", runs: 3, time: "5m" },
    { id: "notes", name: "Note taker", role: "Writes a summary after each meeting", status: "pending", activity: "Next: Weekly review, 14:00", runs: 2, time: "1m" },
    { id: "crm", name: "Customer list", role: "Keeps names and companies up to date", status: "error", activity: "Could not sign in to the customer list", runs: 1, time: "2m" },
  ] as Agent[],
};
const ICONS: Record<string, Content> = {
  inbox: <EnvelopeStrokeIcon />,
  research: <MagnifyingStrokeIcon />,
  notes: <FileTextStrokeIcon />,
  crm: <UsersStrokeIcon />,
};
/** Every agent on one page: what it is for, what it does now, and the one action it needs. Filter by state. */
export function AgentOverview() {
  const [agents, setAgents] = useState(content.agents);
  const [filter, setFilter] = useState("all");
  const shown = agents.filter((agent) => filter === "all" || agent.status === filter);
  const change = (id: string, status: WorkStatus, activity: string) =>
    setAgents(agents.map((agent) => (agent.id === id ? { ...agent, status, activity } : agent)));

  return (
    <div className="w-full max-w-240 @container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-h4 font-semibold">{content.title}</h2>
          <p className="mt-1 text-small text-fg-muted">{content.lead}</p>
        </div>
        <Button size="sm">
          <PlusStrokeIcon aria-hidden="true" />
          {content.add}
        </Button>
      </div>
      <ToggleGroup
        type="single"
        size="sm"
        className="mt-5 max-w-full"
        aria-label={content.filter}
        value={filter}
        onValueChange={(value) => value && setFilter(value)}
      >
        {Object.entries(content.filters).map(([value, label]) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ul role="list" className="mt-4 grid gap-4 @min-[34rem]:grid-cols-2">
        {shown.map((agent) => (
          <li key={agent.id} className="flex">
            <AgentCard
              className="[&>footer]:mt-auto"
              name={agent.name}
              role={agent.role}
              icon={ICONS[agent.id]}
              status={agent.status}
              activity={agent.activity}
              facts={[
                { label: content.runs, value: agent.runs },
                { label: content.time, value: agent.time },
              ]}
              actions={
                agent.status === "running" ? (
                  <Button size="sm" variant="secondary" aria-label={content.stopLabel(agent.name)} onClick={() => change(agent.id, "skipped", content.stopped)}>
                    {content.stop}
                  </Button>
                ) : agent.status === "waiting" ? (
                  <Button size="sm" aria-label={content.answerLabel(agent.name)} onClick={() => change(agent.id, "running", content.answered)}>
                    {content.answer}
                  </Button>
                ) : (
                  <Button size="sm" variant="secondary" aria-label={content.startLabel(agent.name)} onClick={() => change(agent.id, "running", content.started)}>
                    {content.start}
                  </Button>
                )
              }
            />
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-4 rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{content.none}</p>}
    </div>
  );
}
