import { Component, signal } from "@angular/core";
import { Queue } from "@/components/ui/queue";

@Component({
  selector: "app-example",
  imports: [Queue],
  template: ` <lite-queue [(items)]="items" [onSendNow]="send" [onEdit]="edit"></lite-queue> `,
})
export class Example {
  protected readonly items = signal([{ id: "1", text: "Check it on a small phone too" }]);
}
