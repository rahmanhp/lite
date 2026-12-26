import { Component } from "@angular/core";
import { ClarifyingQuestion } from "@/components/ui/clarifying-question";

@Component({
  selector: "app-example",
  imports: [ClarifyingQuestion],
  template: `
    <form
      liteClarifyingQuestion
      question="Which format do you want?"
      [answers]="['Document', 'Slides', 'Spreadsheet']"
      (send)="reply($event)"
      [onSkip]="skip"
    ></form>
  `,
})
export class Example {}
