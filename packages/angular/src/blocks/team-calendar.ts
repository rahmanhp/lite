import { Component, computed, signal } from "@angular/core";
import { plusStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { type DataTone } from "@/components/ui/data-utils";
import { type CalendarEvent, EventCalendar } from "@/components/ui/event-calendar";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Team calendar",
  add: "New event",
  show: "Show calendars",
  close: "Close",
  join: "Join",
  move: "Suggest another time",
  allDay: "All day",
  calendars: {
    team: { label: "Team", tone: "blue" },
    clients: { label: "Clients", tone: "amber" },
    away: { label: "Away", tone: "green" },
  } as Record<string, { label: string; tone: DataTone }>,
  events: [
    { id: "standup", calendar: "team", title: "Standup", start: "2026-12-14T09:00", end: "2026-12-14T09:15", detail: "Everyone, online" },
    {
      id: "review",
      calendar: "team",
      title: "Design review",
      start: "2026-12-16T10:00",
      end: "2026-12-16T11:00",
      detail: "Dina, Bima and Nadia, room 2",
    },
    {
      id: "call",
      calendar: "clients",
      title: "Call with Harbor Labs",
      start: "2026-12-16T13:00",
      end: "2026-12-16T13:45",
      detail: "Dina, online",
    },
    { id: "retro", calendar: "team", title: "Look back", start: "2026-12-18T15:00", end: "2026-12-18T16:00", detail: "Everyone, room 1" },
    {
      id: "visit",
      calendar: "clients",
      title: "Visit to Northwind",
      start: "2026-12-22T09:30",
      end: "2026-12-22T12:00",
      detail: "Bima, at their office",
    },
    { id: "nadia", calendar: "away", title: "Nadia is away", start: "2026-12-07", end: "2026-12-09", detail: "Back on Thursday" },
    { id: "holiday", calendar: "away", title: "Office closed", start: "2026-12-24", end: "2026-12-27", detail: "Everyone" },
  ],
  today: "2026-12-16",
};

const day = new Intl.DateTimeFormat("en-US", { weekday: "long", day: "numeric", month: "long" });

const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

const time = (text: string) => clock.format(new Date(text));

/** When a team meets and who is away. Calendars go on and off, and an event opens beside the month. */
@Component({
  selector: "app-team-calendar",
  imports: [
    Button,
    EventCalendar,
    FilterChip,
    FilterChips,
    Icon,
    Portal,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
  ],
  host: { class: "contents" },
  template: `
    @let event = this.event();
    <div class="flex w-full max-w-280 flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <button liteButton size="sm"><svg [liteIcon]="plusStrokeIcon"></svg>{{ content.add }}</button>
      </div>
      <div liteFilterChips [aria-label]="content.show">
        @for (item of Object.entries(content.calendars); track item[0]) {
          @let id = item[0]; @let calendar = item[1];
          <button
            liteFilterChip
            [pressed]="!hidden().includes(id)"
            (pressedChange)="hidden.set($event ? hidden().filter((one) => one !== id) : [...hidden(), id])"
          >
            {{ calendar.label }}
          </button>
        }
      </div>
      <section
        liteEventCalendar
        [events]="events()"
        [today]="content.today"
        [defaultDate]="content.today"
        [onEventSelect]="onEventCalendarEventSelect"
      ></section>
      <ng-container liteSheet [(open)]="open">
        <div *litePortal liteSheetContent [closeLabel]="content.close" class="gap-6">
          @if (event) {
            <div liteSheetHeader>
              <h2 liteSheetTitle>{{ event.title }}</h2>
              <p liteSheetDescription>{{ content.calendars[event.calendar].label }}</p>
            </div>
            <div class="flex flex-col gap-1 text-small">
              <p class="font-medium">{{ day.format(value()) }}</p>
              <p>{{ event.start.includes("T") ? time(event.start) + " to " + time(event.end) : content.allDay }}</p>
              <p class="text-fg-muted">{{ event.detail }}</p>
            </div>
            @if (event.calendar !== "away") {
              <div liteSheetFooter>
                <button liteButton variant="secondary">{{ content.move }}</button>
                <button liteButton>{{ content.join }}</button>
              </div>
            }
          }
        </div>
      </ng-container>
    </div>
  `,
})
export class TeamCalendar {
  protected readonly hidden = signal<string[]>([]);
  protected readonly chosen = signal<string | undefined>(undefined);
  protected readonly open = signal(false);
  protected readonly events = computed<CalendarEvent[]>(() =>
    content.events
      .filter((event) => !this.hidden().includes(event.calendar))
      .map((event) => ({ ...event, tone: content.calendars[event.calendar].tone })),
  );
  protected readonly event = computed(() => content.events.find((one) => one.id === this.chosen()));
  protected readonly onEventCalendarEventSelect = (one: CalendarEvent) => {
    this.chosen.set(one.id);
    this.open.set(true);
  };
  protected value() {
    const start = this.event()?.start ?? "";
    return new Date(start.includes("T") ? start : `${start}T00:00`);
  }
  protected readonly content = content;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly Object = Object;
  protected readonly day = day;
  protected readonly time = time;
}
