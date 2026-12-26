import { Component } from "@angular/core";
import { PeoplePicker } from "@/components/ui/people-picker";

@Component({
  selector: "app-example",
  imports: [PeoplePicker],
  template: `
    <div litePeoplePicker [(value)]="invited" aria-label="Invite" [people]="[{ id: 'ayu', name: 'Ayu Pratama', detail: 'Design' }]"></div>
  `,
})
export class Example {}
