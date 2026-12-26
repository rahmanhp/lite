import { Component } from "@angular/core";
import { Countdown } from "@/components/ui/countdown";

@Component({
  selector: "app-example",
  imports: [Countdown],
  template: `
    <div liteCountdown to="2027-03-14T09:00:00+07:00" (end)="refresh()"></div>
    <div liteCountdown [to]="expiresAt" variant="inline" [units]="['minutes', 'seconds']"></div>
  `,
})
export class Example {}
