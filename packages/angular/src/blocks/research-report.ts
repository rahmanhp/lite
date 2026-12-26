import { afterRenderEffect, Component, signal } from "@angular/core";
import { fileTextStrokeIcon } from "@liteds/icons-angular";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { Plan } from "@/components/ui/plan";
import { type Source, SourceMark, Sources } from "@/components/ui/sources";
import { TaskList } from "@/components/ui/task-list";
import { Icon } from "@/lib/icon";
import { Focus } from "@/lib/focus";

/** Example content: replace it with your own. */
const content = {
  question: "Should our shop offer same-day delivery in Jakarta?",
  plan: {
    title: "Same-day delivery in Jakarta",
    summary: "I will look at what people expect, what it costs and what similar shops learned.",
    note: "About 5 minutes",
    steps: [
      { id: "demand", title: "Find out how many people want it", details: "Surveys from 2025 and 2026" },
      { id: "cost", title: "Compare the cost of three couriers", details: "Price lists, up to 5 kg" },
      { id: "shops", title: "Read how four similar shops did it" },
      { id: "write", title: "Write a report with advice" },
    ],
  },
  stop: "Stop",
  again: "Ask again",
  report: {
    title: "Same-day delivery in Jakarta",
    type: "Report, 3 sources",
    advice: "Start small: offer it for orders before noon, inside the city, for a fee.",
    parts: [
      {
        title: "People want it, but not for everything",
        text: "Four in ten buyers used same-day delivery last year, mostly for gifts and things they ran out of.",
        source: 0,
      },
      {
        title: "The cost is the same up to 10 km",
        text: "All three couriers charge one price inside the city. Farther out it doubles.",
        source: 1,
      },
      {
        title: "A clear last hour prevents complaints",
        text: "Shops that showed “order before 12:00” next to the button had half as many late orders.",
        source: 2,
      },
    ],
  },
  sources: [
    { title: "Online shopping survey 2026", address: "survey.example.com" },
    { title: "Courier price lists", address: "couriers.example.com" },
    { title: "What four shops learned", address: "shops.example.com" },
  ] as Source[],
};

const { plan, report, sources } = content;

const total = plan.steps.length;

/** Research in three moments: a plan to agree on, the work while it runs, and a report with a source for every claim. */
@Component({
  selector: "app-research-report",
  imports: [ArtifactPanel, Button, Focus, Icon, Message, Plan, SourceMark, Sources, TaskList],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-160 flex-col gap-5">
      <div liteMessage from="user">{{ content.question }}</div>
      @if (stage() === "plan") {
        <section
          litePlan
          [title]="plan.title"
          [summary]="plan.summary"
          [note]="plan.note"
          [steps]="plan.steps"
          [onStart]="() => stage.set('work')"
        ></section>
      }
      @if (stage() === "work") {
        <div class="flex flex-col items-start gap-3">
          <div
            liteTaskList
            [title]="plan.title"
            [tasks]="plan.steps.map((task, i) => ({ id: task.id, title: task.title, details: i === step() ? task.details : undefined, status: i < step() ? 'done' : i === step() ? 'running' : 'pending' }))"
          ></div>
          <button liteButton size="sm" variant="secondary" liteFocus (click)="reset()">{{ content.stop }}</button>
        </div>
      }
      @if (stage() === "report") {
        <div class="h-120">
          <div
            liteArtifactPanel
            [title]="report.title"
            [type]="report.type"
            [onDownload]="undefined"
            [icon]="iconContent"
            [preview]="previewContent"
          >
            <ng-template #iconContent> <svg [liteIcon]="fileTextStrokeIcon"></svg> </ng-template
            ><ng-template #previewContent>
              <article class="flex flex-col gap-5 p-5 sm:p-6">
                <h2 class="text-h4 font-semibold">{{ report.title }}</h2>
                <p class="rounded-lg bg-primary-subtle p-4 text-small font-medium">{{ report.advice }}</p>
                @for (part of report.parts; track part.title) {
                  <section class="flex flex-col gap-1">
                    <h3 class="text-small font-semibold">{{ part.title }}</h3>
                    <p class="text-small text-fg-muted">
                      {{ part.text }}&ngsp;<button liteSourceMark [source]="sources[part.source]" [number]="part.source + 1"></button>
                    </p>
                  </section>
                }
              </article>
            </ng-template>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <button liteSources [items]="sources"></button>
          <button liteButton size="sm" variant="ghost" (click)="reset()">{{ content.again }}</button>
        </div>
      }
    </div>
  `,
})
export class ResearchReport {
  protected readonly stage = signal<"plan" | "work" | "report">("plan");
  protected readonly step = signal(0);
  protected reset() {
    this.stage.set("plan");
    this.step.set(0);
  }
  protected readonly content = content;
  protected readonly plan = plan;
  protected readonly report = report;
  protected readonly fileTextStrokeIcon = fileTextStrokeIcon;
  protected readonly sources = sources;
  constructor() {
    // The example plays the work. Update the tasks from your model here instead.
    afterRenderEffect((onCleanup) => {
      if (this.stage() !== "work") return;
      const next = this.step() + 1;
      const timer = setTimeout(() => (next < total ? this.step.set(next) : this.stage.set("report")), 1400);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
