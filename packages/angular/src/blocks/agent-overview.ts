import { Component, computed, signal } from "@angular/core";
import { envelopeStrokeIcon, fileTextStrokeIcon, magnifyingStrokeIcon, plusStrokeIcon, usersStrokeIcon } from "@liteds/icons-angular";
import { AgentCard } from "@/components/ui/agent-card";
import { Button } from "@/components/ui/button";
import { type WorkStatus } from "@/components/ui/status-mark";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";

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

const ICONS: Record<string, Content> = {
  inbox: { icon: envelopeStrokeIcon },
  research: { icon: magnifyingStrokeIcon },
  notes: { icon: fileTextStrokeIcon },
  crm: { icon: usersStrokeIcon },
};

const start = { text: content.start, label: content.startLabel, variant: "secondary", next: "running", note: content.started } as const;
/** The one action of each state. */
const actionOf = (status: Agent["status"]) =>
  status === "running"
    ? ({ text: content.stop, label: content.stopLabel, variant: "secondary", next: "skipped", note: content.stopped } as const)
    : status === "waiting"
      ? ({ text: content.answer, label: content.answerLabel, variant: undefined, next: "running", note: content.answered } as const)
      : start;

/** Every agent on one page: what it is for, what it does now, and the one action it needs. Filter by state. */
@Component({
  selector: "app-agent-overview",
  imports: [AgentCard, Button, Icon, Render, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-240 @container">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <button liteButton size="sm"><svg [liteIcon]="plusStrokeIcon"></svg>{{ content.add }}</button>
      </div>
      <div
        liteToggleGroup
        type="single"
        size="sm"
        class="mt-5 max-w-full"
        [aria-label]="content.filter"
        [value]="filter()"
        (valueChange)="$event ? filter.set($any($event)) : null"
      >
        @for (item of Object.entries(content.filters); track item[0]) {
          @let value = item[0]; @let label = item[1];
          <button liteToggleGroupItem [value]="value">{{ label }}</button>
        }
      </div>
      <ul role="list" class="mt-4 grid gap-4 @min-[34rem]:grid-cols-2">
        @for (agent of shown(); track agent.id) {
          <li class="flex">
            <article
              liteAgentCard
              class="[&>footer]:mt-auto"
              [name]="agent.name"
              [role]="agent.role"
              [status]="agent.status"
              [activity]="agent.activity"
              [facts]="[
                { label: content.runs, value: agent.runs },
                { label: content.time, value: agent.time },
              ]"
              [icon]="iconContent"
              [actions]="actionsContent"
            >
              <ng-template #iconContent>
                <ng-container *liteRender="ICONS[agent.id]; let text">{{ text }}</ng-container> </ng-template
              ><ng-template #actionsContent>
                <!-- One button in every state, so it keeps the focus. -->
                @let action = actionOf(agent.status);
                <button
                  liteButton
                  size="sm"
                  [variant]="action.variant"
                  [aria-label]="action.label(agent.name)"
                  (click)="change(agent.id, action.next, action.note)"
                >
                  {{ action.text }}
                </button>
              </ng-template>
            </article>
          </li>
        }
      </ul>
      @if (shown().length === 0) {
        <p class="mt-4 rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{{ content.none }}</p>
      }
    </div>
  `,
})
export class AgentOverview {
  protected readonly agents = signal(content.agents);
  protected readonly filter = signal("all");
  protected readonly shown = computed(() => this.agents().filter((agent) => this.filter() === "all" || agent.status === this.filter()));
  protected change(id: string, status: WorkStatus, activity: string) {
    this.agents.set(this.agents().map((agent) => (agent.id === id ? { ...agent, status, activity } : agent)));
  }
  protected readonly content = content;
  protected readonly actionOf = actionOf;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly Object = Object;
  protected readonly ICONS = ICONS;
}
