import { EnvelopeStrokeIcon, FileTextStrokeIcon, MagnifyingStrokeIcon, PlusStrokeIcon, UsersStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { AgentCard } from "@/components/ui/agent-card";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import type { WorkStatus } from "@/components/ui/status-mark";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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
    {
      id: "inbox",
      name: "Inbox helper",
      role: "Sorts new mail and drafts answers",
      status: "running",
      activity: "Reading 6 new messages",
      runs: 14,
      time: "40s",
    },
    {
      id: "research",
      name: "Researcher",
      role: "Finds facts and names the source",
      status: "waiting",
      activity: "Which market first: Jakarta or Surabaya?",
      runs: 3,
      time: "5m",
    },
    {
      id: "notes",
      name: "Note taker",
      role: "Writes a summary after each meeting",
      status: "pending",
      activity: "Next: Weekly review, 14:00",
      runs: 2,
      time: "1m",
    },
    {
      id: "crm",
      name: "Customer list",
      role: "Keeps names and companies up to date",
      status: "error",
      activity: "Could not sign in to the customer list",
      runs: 1,
      time: "2m",
    },
  ] as Agent[],
};
const ICONS: Record<string, ReactNode> = {
  inbox: <Icon as={EnvelopeStrokeIcon} size={20} />,
  research: <Icon as={MagnifyingStrokeIcon} size={20} />,
  notes: <Icon as={FileTextStrokeIcon} size={20} />,
  crm: <Icon as={UsersStrokeIcon} size={20} />,
};

/** Every agent on one page: what it is for, what it does now, and the one action it needs. Filter by state. */
export function AgentOverview() {
  const [agents, setAgents] = useState(content.agents);
  const [filter, setFilter] = useState("all");
  const shown = agents.filter((agent) => filter === "all" || agent.status === filter);
  const change = (id: string, status: WorkStatus, activity: string) =>
    setAgents(agents.map((agent) => (agent.id === id ? { ...agent, status, activity } : agent)));

  return (
    <Box w="100%" maxW={960}>
      <Box row wrap align="start" justify="between" gap={3}>
        <Box shrink>
          <Text variant="h4">{content.title}</Text>
          <Text variant="small" color="fgMuted" style={{ marginTop: 4 }}>
            {content.lead}
          </Text>
        </Box>
        <Button size="sm">
          <PlusStrokeIcon />
          {content.add}
        </Button>
      </Box>
      <ToggleGroup mt={5} size="sm" aria-label={content.filter} value={filter} onValueChange={(value) => value && setFilter(value)}>
        {Object.entries(content.filters).map(([value, label]) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Box mt={4} gap={4} role="list">
        {shown.map((agent) => (
          <Box key={agent.id} row>
            <AgentCard
              icon={ICONS[agent.id]}
              status={agent.status}
              activity={agent.activity}
              facts={[
                { label: content.runs, value: agent.runs },
                { label: content.time, value: agent.time },
              ]}
              actions={
                agent.status === "running" ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={content.stopLabel(agent.name)}
                    onPress={() => change(agent.id, "skipped", content.stopped)}
                  >
                    {content.stop}
                  </Button>
                ) : agent.status === "waiting" ? (
                  <Button
                    size="sm"
                    aria-label={content.answerLabel(agent.name)}
                    onPress={() => change(agent.id, "running", content.answered)}
                  >
                    {content.answer}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={content.startLabel(agent.name)}
                    onPress={() => change(agent.id, "running", content.started)}
                  >
                    {content.start}
                  </Button>
                )
              }
            />
          </Box>
        ))}
      </Box>
      {shown.length === 0 && (
        <Box mt={4} radius="card" border bg="bg" p={8}>
          <Text align="center" variant="small" color="fgMuted">
            {content.none}
          </Text>
        </Box>
      )}
    </Box>
  );
}
