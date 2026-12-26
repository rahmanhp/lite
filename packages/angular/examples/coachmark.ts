import { Component } from "@angular/core";
import { Coachmark } from "@/components/ui/coachmark";

@Component({
  selector: "app-example",
  imports: [Coachmark],
  template: `
    <lite-coachmark
      [(open)]="open"
      [steps]="[
        { target: '#search', title: 'Find anything', description: 'Search looks through projects and files.' },
        { target: '#new', title: 'Start here', description: 'A project holds your files.', side: 'left' },
      ]"
    ></lite-coachmark>
  `,
})
export class Example {}
