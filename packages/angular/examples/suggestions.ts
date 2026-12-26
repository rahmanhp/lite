import { Component } from "@angular/core";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";

@Component({
  selector: "app-example",
  imports: [Suggestion, Suggestions],
  template: `
    <ul liteSuggestions aria-label="Suggestions">
      <li liteSuggestion (selected)="send($event)">Plan my week</li>
      <li liteSuggestion (selected)="send($event)">Draft a reply</li>
    </ul>
  `,
})
export class Example {}
