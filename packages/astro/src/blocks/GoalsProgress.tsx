/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Badge } from "@/components/ui/badge/preact";
import { BulletChart } from "@/components/ui/bullet-chart/preact";
import { Card } from "@/components/ui/card/preact";
import { GaugeChart } from "@/components/ui/gauge-chart/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";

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
    { id: "customers", label: "New customers", owner: "Dina Kusuma", initials: "DK", value: 214, target: 250, next: "Launch the student plan" },
    { id: "demos", label: "Demos booked", owner: "Bima Surya", initials: "BS", value: 64, target: 120, next: "Add booking to the pricing page" },
    { id: "reviews", label: "Reviews", owner: "Nadia Lestari", initials: "NL", value: 32, target: 50, next: "Ask 30 days after sign-up" },
    { id: "articles", label: "Help articles", owner: "Raka Putra", initials: "RP", value: 23, target: 30, next: "Write the three billing articles" },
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
    <div className="flex w-full max-w-240 flex-col gap-4 @container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h4 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.time}</p>
        </div>
        <ToggleGroup type="single" size="sm" aria-label={content.show} value={show} onValueChange={(value) => value && setShow(value)}>
          <ToggleGroupItem value="all">{content.all}</ToggleGroupItem>
          <ToggleGroupItem value="risk">{content.risk}</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="grid gap-4 @md:grid-cols-[2fr_3fr]">
        <GaugeChart
          className="max-w-none"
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
          className="max-w-none"
          title={content.numbers}
          data={goals.map((goal) => ({ label: goal.label, value: goal.value, target: goal.target, max: Math.round(goal.target * 1.15), ranges: [goal.target * EXPECTED * 0.85, goal.target * EXPECTED] }))}
        />
      </div>
      <Card className="gap-2">
        <h3 className="text-small font-semibold">{content.owners}</h3>
        <ul className="divide-y divide-line">
          {goals.map((goal) => (
            <li key={goal.id} className="flex items-start gap-3 py-3 last:pb-0">
              <Avatar aria-hidden="true" size={32}>
                <AvatarFallback>{goal.initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 text-small">
                <p className="font-medium">{goal.label}</p>
                <p className="text-caption text-fg-muted">{goal.owner}</p>
                <p className="mt-1 text-fg-muted">
                  {content.next}: {goal.next}
                </p>
              </div>
              <Badge variant={TONES[state(goal)]}>{content.states[state(goal)]}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
