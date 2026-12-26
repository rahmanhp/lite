import { Component } from "@angular/core";
import { TypingIndicator } from "@/components/ui/typing-indicator";

@Component({
  selector: "app-example",
  imports: [TypingIndicator],
  template: `
    <div liteTypingIndicator></div>
    <div liteTypingIndicator label="Thinking"></div>
  `,
})
export class Example {}
