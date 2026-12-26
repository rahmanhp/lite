import { Component } from "@angular/core";
import { CodeBlock } from "@/components/ui/code-block";

@Component({
  selector: "app-example",
  imports: [CodeBlock],
  template: `
    <figure liteCodeBlock title="Terminal" code="npx @liteds/cli add button" copyLabel="Copy code" copiedLabel="Copied"></figure>
  `,
})
export class Example {}
