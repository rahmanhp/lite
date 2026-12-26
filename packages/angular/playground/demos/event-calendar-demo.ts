import { Component, input, signal } from "@angular/core";
import { type CalendarView, EventCalendar } from "@/components/ui/event-calendar";
import { fill } from "@/components/ui/input-utils";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-event-calendar-demo",
  imports: [EventCalendar],
  host: { class: "contents" },
  template: `
    <div class="flex w-full flex-col gap-3">
      <section
        liteEventCalendar
        [events]="[...c.calendar.events]"
        [defaultDate]="c.calendar.today"
        [today]="c.calendar.today"
        [view]="view()"
        [onEventSelect]="(event) => chosen.set(event.title)"
      ></section>
      <p role="status" class="text-small text-fg-muted">{{ chosen() ? fill(c.calendar.chosen, { name: chosen() }) : c.calendar.help }}</p>
    </div>
  `,
})
export class EventCalendarDemo {
  readonly view = input<CalendarView>("month");
  protected readonly chosen = signal("");
  protected readonly c = c;
  protected readonly fill = fill;
}
