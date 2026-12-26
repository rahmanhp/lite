import { Component } from "@angular/core";
import { Poll } from "@/components/ui/poll";

@Component({
  selector: "app-example",
  imports: [Poll],
  template: `
    <form
      litePoll
      question="Where should we have lunch?"
      [options]="[{ id: 'pizza', label: 'Pizza place', votes: 8 }]"
      (vote)="vote($event)"
    ></form>
  `,
})
export class Example {}
