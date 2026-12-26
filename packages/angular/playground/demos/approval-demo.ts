import { Component, signal } from "@angular/core";
import { Approval } from "@/components/ui/approval";
import { chatDemo as c } from "@/content/chat-demo";

@Component({
  selector: "app-approval-demo",
  imports: [Approval],
  host: { class: "contents" },
  template: `
    @let answer = this.answer();
    <div
      liteApproval
      [title]="c.approval.title"
      [details]="c.approval.details"
      [status]="answer === null ? 'waiting' : answer === 'denied' ? 'denied' : 'approved'"
      [result]="answer ? c.approval[answer] : undefined"
      (allow)="this.answer.set($event)"
      [onDeny]="() => this.answer.set('denied')"
    ></div>
  `,
})
export class ApprovalDemo {
  protected readonly answer = signal<"once" | "always" | "denied" | null>(null);
  protected readonly c = c;
}
