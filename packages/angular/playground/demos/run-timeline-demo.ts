import { booleanAttribute, Component, computed, input } from "@angular/core";
import { type RunSpan, RunTimeline } from "@/components/ui/run-timeline";
import { agentDemo as c } from "@/content/agent-demo";
import { RunButton } from "./run-button";
import { useRun } from "./shared";

const total = 15800;

const spans: RunSpan[] = [...c.timeline];

@Component({
  selector: "app-run-timeline-demo",
  imports: [RunButton, RunTimeline],
  host: { class: "contents" },
  template: `
    @if (!live()) {
      <div liteRunTimeline class="max-w-160" [spans]="spans"></div>
    } @else {
      <div class="flex w-full flex-col items-center gap-4 max-w-160">
        <div
          liteRunTimeline
          [spans]="spans.filter((span) => span.start <= now()).map((span) => ({ ...span, end: (span.end ?? total) <= now() ? span.end : undefined }))"
          [now]="now()"
        ></div>
        <app-run-button [run]="run()"></app-run-button>
      </div>
    }
  `,
})
export class RunTimelineDemo {
  readonly live = input(false, { transform: booleanAttribute });
  protected readonly run = useRun(() => (this.live() ? 40 : 79), 79, 100);
  protected readonly now = computed(() => this.run().step * 200);
  protected readonly spans = spans;
  protected readonly total = total;
}
