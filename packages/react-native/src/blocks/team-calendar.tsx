import { PlusStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import type { DataTone } from "@/components/ui/data-utils";
import { EventCalendar, type CalendarEvent } from "@/components/ui/event-calendar";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Text } from "@/components/ui/text";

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

/** When a team meets and who is away. Calendars go on and off, and an event opens beside the month. */
export function TeamCalendar() {
  const [hidden, setHidden] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string>();
  const [open, setOpen] = useState(false);
  const events: CalendarEvent[] = content.events
    .filter((event) => !hidden.includes(event.calendar))
    .map((event) => ({ ...event, tone: content.calendars[event.calendar].tone }));
  const event = content.events.find((one) => one.id === chosen);
  const time = (text: string) => clock.format(new Date(text));
  return (
    <Box w="100%" maxW={1120} gap={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Text variant="h4">{content.title}</Text>
        <Button size="sm">
          <PlusStrokeIcon />
          {content.add}
        </Button>
      </Box>
      <FilterChips aria-label={content.show}>
        {Object.entries(content.calendars).map(([id, calendar]) => (
          <FilterChip
            key={id}
            pressed={!hidden.includes(id)}
            onPressedChange={(on) => setHidden(on ? hidden.filter((one) => one !== id) : [...hidden, id])}
          >
            {calendar.label}
          </FilterChip>
        ))}
      </FilterChips>
      <EventCalendar
        events={events}
        today={content.today}
        defaultDate={content.today}
        onEventSelect={(one) => {
          setChosen(one.id);
          setOpen(true);
        }}
      />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent gap={6} closeLabel={content.close}>
          {event && (
            <>
              <SheetHeader>
                <SheetTitle>{event.title}</SheetTitle>
                <SheetDescription>{content.calendars[event.calendar].label}</SheetDescription>
              </SheetHeader>
              <Box gap={1}>
                <Text variant="small" weight="medium">
                  {day.format(new Date(event.start.includes("T") ? event.start : `${event.start}T00:00`))}
                </Text>
                <Text variant="small">{event.start.includes("T") ? `${time(event.start)} to ${time(event.end)}` : content.allDay}</Text>
                <Text variant="small" color="fgMuted">
                  {event.detail}
                </Text>
              </Box>
              {event.calendar !== "away" && (
                <SheetFooter>
                  <Button variant="secondary">{content.move}</Button>
                  <Button>{content.join}</Button>
                </SheetFooter>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </Box>
  );
}
