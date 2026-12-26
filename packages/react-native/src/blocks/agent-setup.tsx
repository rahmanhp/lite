import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { PeoplePicker } from "@/components/ui/people-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";

/** Example content: replace it with your own. */
const content = {
  title: "New agent",
  lead: "Say what it is for, what it may do and when it has to ask.",
  job: {
    title: "Job",
    name: "Name",
    nameValue: "Inbox helper",
    task: "What should it do?",
    taskValue: "Read new mail every morning. Sort it by customer, and draft an answer to simple questions.",
    model: "Model",
    models: { fast: "Fast, for simple work", deep: "Deep, thinks longer" },
  },
  tools: {
    title: "Tools",
    lead: "It can only use what you turn on.",
    items: [
      { id: "mail", name: "Mail", text: "Read messages and write drafts", on: true },
      { id: "calendar", name: "Calendar", text: "See when you are free", on: true },
      { id: "send", name: "Send mail", text: "Answer without asking you", on: false },
    ],
  },
  limits: {
    title: "Limits",
    lead: "It stops and asks when it reaches one.",
    steps: "Steps in one run",
    budget: "Budget for a month",
    people: "Who can say yes",
    peoplePlaceholder: "Add a person",
    peopleHint: "They get a message when the agent needs an answer.",
  },
  people: [
    { id: "ana", name: "Ana Putri", detail: "Design" },
    { id: "bima", name: "Bima Surya", detail: "Finance" },
    { id: "dina", name: "Dina Kusuma", detail: "Support" },
  ],
  save: "Create agent",
  test: "Try it first",
  saved: (name: string) => `${name} is ready. It starts tomorrow at 8:00.`,
};

/** A new agent in three parts: its job, the tools it may use, and the limits where it stops and asks a person. */
export function AgentSetup() {
  const { job, tools, limits } = content;
  const [message, setMessage] = useState("");
  const section = "grid gap-4 border-b border-line p-4 @sm:grid-cols-[12rem_1fr] @sm:gap-8 @sm:p-6";
  return (
    <Box w="100%" maxW={800}>
      <Box radius="card" border bg="bg" onChange={() => setMessage("")}>
        <Box borderBottom p={4}>
          <Text variant="h5">{content.title}</Text>
          <Text variant="small" color="fgMuted" style={{ marginTop: 4 }}>
            {content.lead}
          </Text>
        </Box>
        <Box gap={4} borderBottom p={4}>
          <Text variant="small" weight="semibold" role="heading">
            {job.title}
          </Text>
          <Box shrink gap={4}>
            <Box gap={1.5}>
              <Label>{job.name}</Label>
              <Input defaultValue={job.nameValue} />
            </Box>
            <Box gap={1.5}>
              <Label>{job.task}</Label>
              <Textarea rows={4} defaultValue={job.taskValue} />
            </Box>
            <Box gap={1.5}>
              <Label>{job.model}</Label>
              <Select defaultValue="fast">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(job.models).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Box>
          </Box>
        </Box>
        <Box gap={4} borderBottom p={4}>
          <Box>
            <Text variant="small" weight="semibold" role="heading">
              {tools.title}
            </Text>
            <Text variant="caption" color="fgMuted" style={{ marginTop: 4 }}>
              {tools.lead}
            </Text>
          </Box>
          <Box shrink divide radius="card" border>
            {tools.items.map((tool) => (
              <Box key={tool.id} row align="center" justify="between" gap={4} px={4} py={3}>
                <Box shrink>
                  <Label>{tool.name}</Label>
                  <Text variant="caption" color="fgMuted">
                    {tool.text}
                  </Text>
                </Box>
                <Switch defaultChecked={tool.on} />
              </Box>
            ))}
          </Box>
        </Box>
        <Box gap={4} borderBottom p={4}>
          <Box>
            <Text variant="small" weight="semibold" role="heading">
              {limits.title}
            </Text>
            <Text variant="caption" color="fgMuted" style={{ marginTop: 4 }}>
              {limits.lead}
            </Text>
          </Box>
          <Box shrink gap={4}>
            <Box gap={1.5}>
              <Label>{limits.steps}</Label>
              <NumberInput defaultValue={20} min={1} max={100} step={5} />
            </Box>
            <Box gap={1.5}>
              <Label>{limits.budget}</Label>
              <CurrencyInput currency="USD" locale="en-US" decimals={0} defaultValue={25} min={0} />
            </Box>
            <Box gap={1.5}>
              <Label>{limits.people}</Label>
              <PeoplePicker people={content.people} defaultValue={["ana"]} placeholder={limits.peoplePlaceholder} />
              <Text variant="caption" color="fgMuted">
                {limits.peopleHint}
              </Text>
            </Box>
          </Box>
        </Box>
        <Box row wrap align="center" justify="end" gap={3} p={4}>
          <Text variant="small" color="success" aria-live="polite" style={{ marginEnd: "auto" }}>
            {message || null}
          </Text>
          <Button
            variant="secondary"
            onPress={() => {
              setMessage(content.saved(String(new FormData(event.currentTarget).get("name"))));
            }}
          >
            {content.test}
          </Button>
          <Button
            onPress={() => {
              setMessage(content.saved(String(new FormData(event.currentTarget).get("name"))));
            }}
          >
            {content.save}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
