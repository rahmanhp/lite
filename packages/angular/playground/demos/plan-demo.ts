import { booleanAttribute, Component, input, signal } from "@angular/core";
import { Plan } from "@/components/ui/plan";
import { agentDemo as c } from "@/content/agent-demo";
import { RunButton } from "./run-button";
import { useRun } from "./shared";

/** `writing` plays the plan coming in. */
@Component({
  selector: "app-plan-demo",
  imports: [Plan, RunButton],
  host: { class: "contents" },
  template: `
    @if (!writing()) {
      <div class="flex w-full flex-col items-center gap-4 max-w-120">
        <section
          litePlan
          [title]="c.plan.title"
          [summary]="c.plan.summary"
          [steps]="[...c.plan.steps].slice(0, run().step)"
          [status]="approved() ? 'approved' : run().step < c.plan.steps.length ? 'writing' : 'ready'"
          [note]="c.plan.note"
          [onStart]="() => approved.set(true)"
          [onEdit]="() => undefined"
        ></section>
      </div>
    } @else {
      <div class="flex w-full flex-col items-center gap-4 max-w-120">
        <section
          litePlan
          [title]="c.plan.title"
          [summary]="c.plan.summary"
          [steps]="[...c.plan.steps].slice(0, run().step)"
          [status]="approved() ? 'approved' : run().step < c.plan.steps.length ? 'writing' : 'ready'"
          [note]="c.plan.note"
          [onStart]="() => approved.set(true)"
          [onEdit]="() => undefined"
        ></section>
        <app-run-button [run]="{ ...run(), start: run2, }"></app-run-button>
      </div>
    }
  `,
})
export class PlanDemo {
  readonly writing = input(false, { transform: booleanAttribute });
  protected readonly approved = signal(false);
  protected readonly run = useRun(() => (this.writing() ? 1 : c.plan.steps.length), c.plan.steps.length, 900);
  protected readonly run2 = () => {
    this.approved.set(false);
    this.run().start();
  };
  protected readonly c = c;
}
