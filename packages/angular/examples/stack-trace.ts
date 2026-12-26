import { Component } from "@angular/core";
import { StackTrace } from "@/components/ui/stack-trace";

@Component({
  selector: "app-example",
  imports: [StackTrace],
  template: `
    <section
      liteStackTrace
      [stack]="error.stack"
      [excerpt]="{ start: 7, line: 9, code: code }"
      [onOpen]="(frame) => openInEditor(frame.file, frame.line)"
    ></section>
  `,
})
export class Example {}
