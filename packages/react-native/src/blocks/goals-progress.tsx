import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { BulletChart } from "@/components/ui/bullet-chart";
import { Card } from "@/components/ui/card";
import { GaugeChart } from "@/components/ui/gauge-chart";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Example content: replace it with your own. */
const content = {
  title: "Goals for this quarter",
  time: "9 of 13 weeks are over",
  show: "Show goals",
  all: "All",
  risk: "Needs attention",
  overall: "Overall",
  overallNote: "Average of all goals",
  zones: ["Behind", "At risk", "On track"],
  numbers: "Now and target",
  owners: "Status by owner",
  next: "Next",
  states: { good: "On track", risk: "At risk", behind: "Behind" },
  goals: [
    {
      id: "customers",
      label: "New customers",
      owner: "Dina Kusuma",
      initials: "DK",
      value: 214,
      target: 250,
      next: "Launch the student plan",
    },
    {
      id: "demos",
      label: "Demos booked",
      owner: "Bima Surya",
      initials: "BS",
      value: 64,
      target: 120,
      next: "Add booking to the pricing page",
    },
    { id: "reviews", label: "Reviews", owner: "Nadia Lestari", initials: "NL", value: 32, target: 50, next: "Ask 30 days after sign-up" },
    {
      id: "articles",
      label: "Help articles",
      owner: "Raka Putra",
      initials: "RP",
      value: 23,
      target: 30,
      next: "Write the three billing articles",
    },
  ],
};
/** How much of the quarter is over. A goal is on track when it is at least as far. */
const EXPECTED = 9 / 13;
const TONES = { good: "success", risk: "warning", behind: "danger" } as const;

const state = (goal: { value: number; target: number }) => {
  const pace = goal.value / goal.target / EXPECTED;
  return pace >= 1 ? "good" : pace >= 0.85 ? "risk" : "behind";
};

/** Goals with their number, target, owner and next step. The state comes from the pace, so nobody has to guess it. */
export function GoalsProgress() {
  const [show, setShow] = useState("all");
  const goals = content.goals.filter((goal) => show === "all" || state(goal) !== "good");
  const overall = content.goals.reduce((total, goal) => total + Math.min(1, goal.value / goal.target), 0) / content.goals.length;
  return (
    <Box w="100%" maxW={960} gap={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Box shrink>
          <Text variant="h4">{content.title}</Text>
          <Text variant="small" color="fgMuted">
            {content.time}
          </Text>
        </Box>
        <ToggleGroup size="sm" aria-label={content.show} value={show} onValueChange={(value) => value && setShow(value)}>
          <ToggleGroupItem value="all">{content.all}</ToggleGroupItem>
          <ToggleGroupItem value="risk">{content.risk}</ToggleGroupItem>
        </ToggleGroup>
      </Box>
      <Box gap={4}>
        <GaugeChart
          title={content.overall}
          description={content.overallNote}
          value={overall}
          max={1}
          format={{ style: "percent" }}
          zones={[
            { to: EXPECTED * 0.85, tone: "danger", label: content.zones[0] },
            { to: EXPECTED, tone: "warning", label: content.zones[1] },
            { to: 1, tone: "success", label: content.zones[2] },
          ]}
        />
        <BulletChart
          title={content.numbers}
          data={goals.map((goal) => ({
            label: goal.label,
            value: goal.value,
            target: goal.target,
            max: Math.round(goal.target * 1.15),
            ranges: [goal.target * EXPECTED * 0.85, goal.target * EXPECTED],
          }))}
        />
      </Box>
      <Card gap={2}>
        <Text variant="small" weight="semibold" role="heading">
          {content.owners}
        </Text>
        <Box divide>
          {goals.map((goal) => (
            <Box key={goal.id} row align="start" gap={3} py={3}>
              <Avatar aria-hidden size={32}>
                <AvatarFallback>{goal.initials}</AvatarFallback>
              </Avatar>
              <Box flex>
                <Text variant="small" weight="medium">
                  {goal.label}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {goal.owner}
                </Text>
                <Text variant="small" color="fgMuted" style={{ marginTop: 4 }}>
                  {content.next}: {goal.next}
                </Text>
              </Box>
              <Badge variant={TONES[state(goal)]} self="start">
                {content.states[state(goal)]}
              </Badge>
            </Box>
          ))}
        </Box>
      </Card>
    </Box>
  );
}
