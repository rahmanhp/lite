import { Component } from "@angular/core";
import { MentionInput } from "@/components/ui/mention-input";

@Component({
  selector: "app-example",
  imports: [MentionInput],
  template: `
    <div
      liteMentionInput
      aria-label="Comment"
      [people]="[{ id: 'ayu', name: 'Ayu Pratama', detail: 'Design' }]"
      [(value)]="text"
      (mentioned)="notify($event)"
    ></div>
  `,
})
export class Example {}
