import { Component } from "@angular/core";
import { EventCalendar } from "@/components/ui/event-calendar";

@Component({
  selector: "app-example",
  imports: [EventCalendar],
  template: `
    <section
      liteEventCalendar
      [events]="[
        { id: '1', title: 'Design review', start: '2026-12-16T10:00', end: '2026-12-16T11:30' },
        { id: '2', title: 'Holiday', start: '2026-12-24', end: '2026-12-27', tone: 'amber' },
      ]"
      [onEventSelect]="open"
    ></section>
  `,
})
export class Example {}
