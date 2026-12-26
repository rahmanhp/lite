import { Component } from "@angular/core";
import { StackTrace } from "@/components/ui/stack-trace";
import { agentDemo as c } from "@/content/agent-demo";

@Component({
  selector: "app-stack-trace-demo",
  imports: [StackTrace],
  host: { class: "contents" },
  template: `
    <section liteStackTrace class="max-w-160" [stack]="c.stack.text" [excerpt]="c.stack.excerpt" [onOpen]="() => undefined"></section>
  `,
})
export class StackTraceDemo {
  protected readonly c = c;
}
