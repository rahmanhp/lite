import { booleanAttribute, Component, computed, input, signal } from "@angular/core";
import { WorkflowCanvas, type WorkflowStep } from "@/components/ui/workflow-canvas";
import { agentDemo as c } from "@/content/agent-demo";
import { external } from "@/lib/reactive";
import { RunButton } from "./run-button";
import { useRun, STEP_ICONS, PHONE, watchPhone } from "./shared";

const { steps, links } = c.workflow;

// Column by column: the form, sorting, then the answer and the ticket together, then the email.
const column = [0, 1, 2, 2, 3];

@Component({
  selector: "app-workflow-canvas-demo",
  imports: [RunButton, WorkflowCanvas],
  host: { class: "contents" },
  template: `
    <div class="flex w-full flex-col items-center gap-4 max-w-none">
      @for (key of [downNow() ? "down" : "right"]; track key) {
        <div
          liteWorkflowCanvas
          [(value)]="chosen"
          [class]="downNow() ? 'h-120' : 'h-90'"
          [steps]="list()"
          [links]="[...links]"
          [direction]="downNow() ? 'down' : 'right'"
          [onStepMove]="downNow() ? undefined : () => undefined"
        ></div>
      }
      <app-run-button [run]="run()" again></app-run-button>
    </div>
  `,
})
export class WorkflowCanvasDemo {
  readonly down = input(false, { transform: booleanAttribute });
  protected readonly phone = external(watchPhone, () => window.matchMedia(PHONE).matches, false);
  protected readonly downNow = computed(() => this.down() || this.phone());
  protected readonly chosen = signal<string | undefined>(undefined);
  protected readonly run = useRun(() => 2, 4, 1600);
  protected readonly list = computed(() =>
    steps.map(
      (step, i): WorkflowStep => ({
        ...step,
        icon: STEP_ICONS[step.icon],
        status: column[i] < this.run().step ? "done" : column[i] === this.run().step ? "running" : "pending",
      }),
    ),
  );
  protected readonly links = links;
}
