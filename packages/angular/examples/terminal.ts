import { Component } from "@angular/core";
import { Terminal } from "@/components/ui/terminal";

@Component({
  selector: "app-example",
  imports: [Terminal],
  template: `
    <section
      liteTerminal
      title="lite-app"
      [entries]="[
        { id: '1', command: 'npm install', output: 'added 214 packages in 6s', exitCode: 0 },
        { id: '2', command: 'npm test', output: output },
      ]"
    ></section>
  `,
})
export class Example {}
