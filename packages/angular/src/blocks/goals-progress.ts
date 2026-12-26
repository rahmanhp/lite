import { Component, computed, signal } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BulletChart } from "@/components/ui/bullet-chart";
import { Card } from "@/components/ui/card";
import { GaugeChart } from "@/components/ui/gauge-chart";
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

const overall = content.goals.reduce((total, goal) => total + Math.min(1, goal.value / goal.target), 0) / content.goals.length;

/** Goals with their number, target, owner and next step. The state comes from the pace, so nobody has to guess it. */
@Component({
  selector: "app-goals-progress",
  imports: [Avatar, AvatarFallback, Badge, BulletChart, Card, GaugeChart, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-240 flex-col gap-4 @container">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.time }}</p>
        </div>
        <div
          liteToggleGroup
          type="single"
          size="sm"
          [aria-label]="content.show"
          [value]="show()"
          (valueChange)="$event ? show.set($any($event)) : null"
        >
          <button liteToggleGroupItem value="all">{{ content.all }}</button>
          <button liteToggleGroupItem value="risk">{{ content.risk }}</button>
        </div>
      </div>
      <div class="grid gap-4 @md:grid-cols-[2fr_3fr]">
        <figure
          liteGaugeChart
          class="max-w-none"
          [title]="content.overall"
          [description]="content.overallNote"
          [value]="overall"
          [max]="1"
          [format]="{ style: 'percent' }"
          [zones]="[
            { to: EXPECTED * 0.85, tone: 'danger', label: content.zones[0] },
            { to: EXPECTED, tone: 'warning', label: content.zones[1] },
            { to: 1, tone: 'success', label: content.zones[2] },
          ]"
        ></figure>
        <figure
          liteBulletChart
          class="max-w-none"
          [title]="content.numbers"
          [data]="goals().map((goal) => ({ label: goal.label, value: goal.value, target: goal.target, max: Math.round(goal.target * 1.15), ranges: [goal.target * EXPECTED * 0.85, goal.target * EXPECTED] }))"
        ></figure>
      </div>
      <div liteCard class="gap-2">
        <h3 class="text-small font-semibold">{{ content.owners }}</h3>
        <ul class="divide-y divide-line">
          @for (goal of goals(); track goal.id) {
            <li class="flex items-start gap-3 py-3 last:pb-0">
              <span liteAvatar aria-hidden="true" [size]="32">
                <span liteAvatarFallback>{{ goal.initials }}</span>
              </span>
              <div class="min-w-0 flex-1 text-small">
                <p class="font-medium">{{ goal.label }}</p>
                <p class="text-caption text-fg-muted">{{ goal.owner }}</p>
                <p class="mt-1 text-fg-muted">{{ content.next }}: {{ goal.next }}</p>
              </div>
              <span liteBadge [variant]="TONES[state(goal)]">{{ content.states[state(goal)] }}</span>
            </li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class GoalsProgress {
  protected readonly show = signal("all");
  protected readonly goals = computed(() => content.goals.filter((goal) => this.show() === "all" || state(goal) !== "good"));
  protected readonly content = content;
  protected readonly overall = overall;
  protected readonly EXPECTED = EXPECTED;
  protected readonly Math = Math;
  protected readonly TONES = TONES;
  protected readonly state = state;
}
