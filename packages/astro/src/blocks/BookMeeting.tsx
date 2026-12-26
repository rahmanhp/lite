/** @jsxImportSource preact */
import { arrowLeftStrokeIcon, checkCircleStrokeIcon, clockStrokeIcon, globeStrokeIcon, videoCameraStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Button } from "@/components/ui/button/preact";
import { Calendar } from "@/components/ui/calendar/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { TagInput } from "@/components/ui/tag-input/preact";
import { Textarea } from "@/components/ui/textarea/preact";
import { createIcon } from "@/lib/icon";

const ClockStrokeIcon = createIcon(clockStrokeIcon);
const VideoCameraStrokeIcon = createIcon(videoCameraStrokeIcon);
const GlobeStrokeIcon = createIcon(globeStrokeIcon);
const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);
const ArrowLeftStrokeIcon = createIcon(arrowLeftStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  host: "Ana Putri",
  initials: "AP",
  title: "Meet the design team",
  text: "Show us what you are working on, and we help you with the next step.",
  facts: ["30 minutes", "Video call", "Jakarta time, GMT+7"],
  pick: "Pick a time",
  /** The example starts on this day, so it looks the same every day. Use `new Date()` instead. */
  today: new Date(2027, 0, 11),
  start: new Date(2027, 0, 14),
  times: ["9:00", "9:30", "10:30", "13:00", "14:30", "16:00"],
  /** Taken on Fridays. */
  taken: ["9:00", "13:00"],
  back: "Other time",
  name: "Your name",
  email: "Email",
  guests: "Guests",
  guestsHint: "Email addresses, press Enter after each.",
  notes: "What do you want to talk about?",
  book: "Book this time",
  booked: "It is in the calendar",
  bookedText: (email: string) => `The invitation is on its way to ${email}.`,
  change: "Change the time",
};
const ICONS = [ClockStrokeIcon, VideoCameraStrokeIcon, GlobeStrokeIcon];
const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });
/** Book a meeting in two steps: a day with its free times, then who comes. Weekends and past days are off. */
export function BookMeeting() {
  const [date, setDate] = useState(content.start);
  const [time, setTime] = useState<string | null>(null);
  const [booked, setBooked] = useState("");
  const times = content.times.filter((option) => date.getDay() !== 5 || !content.taken.includes(option));
  const reset = () => {
    setTime(null);
    setBooked("");
  };
  return (
    <div className="w-full max-w-240 @container">
      <div className="grid rounded-lg border border-line bg-bg @lg:grid-cols-[16rem_1fr]">
        <div className="flex flex-col gap-4 border-b border-line p-4 @sm:p-6 @lg:border-r @lg:border-b-0">
          <div className="flex items-center gap-2 text-small text-fg-muted">
            <Avatar size={32}>
              <AvatarFallback>{content.initials}</AvatarFallback>
            </Avatar>
            {content.host}
          </div>
          <div>
            <h2 className="text-h5 font-semibold">{content.title}</h2>
            <p className="mt-1 text-small text-fg-muted">{content.text}</p>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-small text-fg-muted @lg:flex-col">
            {content.facts.map((fact, i) => {
              const Icon = ICONS[i];
              return (
                <li key={fact} className="flex items-center gap-2">
                  <Icon aria-hidden="true" className="size-4" />
                  {fact}
                </li>
              );
            })}
          </ul>
        </div>
        {booked ? (
          <div role="status" className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <CheckCircleStrokeIcon aria-hidden="true" className="size-10 text-success" />
            <h3 className="text-h5 font-semibold">{content.booked}</h3>
            <p className="text-small font-medium">
              {day.format(date)}, {time}
            </p>
            <p className="text-small text-fg-muted">{content.bookedText(booked)}</p>
            <Button size="sm" variant="ghost" className="mt-2" autoFocus onClick={reset}>
              {content.change}
            </Button>
          </div>
        ) : time ? (
          <form
            className="flex flex-col gap-4 p-4 @sm:p-6"
            onSubmit={(event) => {
              event.preventDefault();
              setBooked(String(new FormData(event.currentTarget).get("email")));
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-small font-semibold">
                {day.format(date)}, {time}
              </h3>
              <Button type="button" size="sm" variant="ghost" onClick={reset}>
                <ArrowLeftStrokeIcon aria-hidden="true" />
                {content.back}
              </Button>
            </div>
            <div className="grid gap-4 @min-[30rem]:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="book-meeting-name">{content.name}</Label>
                <Input id="book-meeting-name" name="name" autoComplete="name" required autoFocus />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="book-meeting-email">{content.email}</Label>
                <Input id="book-meeting-email" name="email" type="email" autoComplete="email" required />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="book-meeting-guests">{content.guests}</Label>
              <TagInput id="book-meeting-guests" name="guests" pattern="[^@ ]+@[^@ ]+\.[^@ ]+" aria-describedby="book-meeting-hint" />
              <p id="book-meeting-hint" className="text-caption text-fg-muted">
                {content.guestsHint}
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="book-meeting-notes">{content.notes}</Label>
              <Textarea id="book-meeting-notes" name="notes" rows={3} />
            </div>
            <Button type="submit" className="self-end">
              {content.book}
            </Button>
          </form>
        ) : (
          <div className="grid gap-6 p-4 @min-[36rem]:grid-cols-[auto_1fr] @sm:p-6">
            <Calendar
              className="justify-self-center"
              mode="single"
              required
              today={content.today}
              defaultMonth={content.start}
              selected={date}
              onSelect={(next) => next && setDate(next)}
              disabled={[{ before: content.today }, { dayOfWeek: [0, 6] }]}
            />
            <section aria-labelledby="book-meeting-times" className="flex flex-col gap-3">
              <div>
                <h3 id="book-meeting-times" className="text-small font-semibold">
                  {content.pick}
                </h3>
                <p aria-live="polite" className="text-caption text-fg-muted">
                  {day.format(date)}
                </p>
              </div>
              <ul className="grid grid-cols-2 gap-2 @min-[24rem]:grid-cols-3 @min-[36rem]:grid-cols-2">
                {times.map((option) => (
                  <li key={option} className="flex">
                    <Button size="sm" variant="secondary" className="w-full" onClick={() => setTime(option)}>
                      {option}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
