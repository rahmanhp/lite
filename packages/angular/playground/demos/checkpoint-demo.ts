import { Component, signal } from "@angular/core";
import { Checkpoint } from "@/components/ui/checkpoint";
import { agentDemo as c } from "@/content/agent-demo";

@Component({
  selector: "app-checkpoint-demo",
  imports: [Checkpoint],
  host: { class: "contents" },
  template: `
    <div
      liteCheckpoint
      [title]="c.checkpoint.title"
      [details]="c.checkpoint.details"
      [warning]="c.checkpoint.warning"
      [restored]="restored()"
      [onRestore]="() => restored.set(true)"
      class="max-w-140"
    ></div>
  `,
})
export class CheckpointDemo {
  protected readonly restored = signal(false);
  protected readonly c = c;
}
