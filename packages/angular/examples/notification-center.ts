import { Component } from "@angular/core";
import { NotificationCenter } from "@/components/ui/notification-center";

@Component({
  selector: "app-example",
  imports: [NotificationCenter],
  template: `
    <button
      liteNotificationCenter
      [items]="[{ id: '1', title: 'Ayu left a comment', time: '5 min ago', unread: true }]"
      [onSelect]="open"
      [onMarkAllRead]="markAll"
    ></button>
  `,
})
export class Example {}
