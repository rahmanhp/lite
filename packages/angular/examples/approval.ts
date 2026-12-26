import { Component } from "@angular/core";
import { Approval } from "@/components/ui/approval";

@Component({
  selector: "app-example",
  imports: [Approval],
  template: `
    <div
      liteApproval
      title="Send this email?"
      details="To the launch team, 6 people. You cannot take it back."
      [status]="status"
      (allow)="allow()"
      [onDeny]="deny"
    ></div>
  `,
})
export class Example {}
