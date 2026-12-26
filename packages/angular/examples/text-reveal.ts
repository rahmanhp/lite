import { Component } from "@angular/core";
import { TextReveal } from "@/components/ui/text-reveal";

@Component({
  selector: "app-example",
  imports: [TextReveal],
  template: `
    <h1 liteTextReveal class="text-display">Good design is quiet.</h1>
    <p liteTextReveal by="scroll">Every page starts empty. Then come the words…</p>
  `,
})
export class Example {}
