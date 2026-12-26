import { afterRenderEffect, Component, signal } from "@angular/core";
import { ToolCall } from "@/components/ui/tool-call";
import { chatDemo as c } from "@/content/chat-demo";

/** A tool that failed: Try again runs it, and then it works. */
@Component({
  selector: "app-tool-call-retry-demo",
  imports: [ToolCall],
  host: { class: "contents" },
  template: `
    <div liteToolCall [name]="c.tool.name" [status]="status()" [details]="c.tool[status()]" [onRetry]="() => status.set('running')"></div>
  `,
})
export class ToolCallRetryDemo {
  protected readonly status = signal<"error" | "running" | "done">("error");
  protected readonly c = c;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (this.status() !== "running") return;
      const timer = setTimeout(() => this.status.set("done"), 1500);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
