import { booleanAttribute, Component, computed, input } from "@angular/core";
import { Terminal } from "@/components/ui/terminal";
import { agentDemo as c } from "@/content/agent-demo";
import { RunButton } from "./run-button";
import { useRun } from "./shared";

const { title, install, test } = c.terminal;

@Component({
  selector: "app-terminal-demo",
  imports: [RunButton, Terminal],
  host: { class: "contents" },
  template: `
    @if (failed()) {
      <section liteTerminal class="max-w-140" [title]="title" [entries]="[{ id: 'build', ...c.terminal.failed, exitCode: 1 }]"></section>
    } @else {
      <div class="flex w-full flex-col items-center gap-4 max-w-140">
        <section
          liteTerminal
          [title]="title"
          [entries]="[ { id: 'install', ...install, exitCode: 0 }, { id: 'test', command: test.command, output: test.lines.slice(0, run().step).join('\\n'), exitCode: done() ? 0 : undefined }, ]"
        ></section>
        <app-run-button [run]="run()" again></app-run-button>
      </div>
    }
  `,
})
export class TerminalDemo {
  readonly failed = input(false, { transform: booleanAttribute });
  protected readonly run = useRun(() => test.lines.length, test.lines.length, 500);
  protected readonly done = computed(() => this.run().step >= test.lines.length);
  protected readonly title = title;
  protected readonly c = c;
  protected readonly install = install;
  protected readonly test = test;
}
