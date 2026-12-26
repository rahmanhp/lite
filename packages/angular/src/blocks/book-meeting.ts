import { Component, computed, signal } from "@angular/core";
import { arrowLeftStrokeIcon, checkCircleStrokeIcon, clockStrokeIcon, globeStrokeIcon, videoCameraStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TagInput } from "@/components/ui/tag-input";
import { Textarea } from "@/components/ui/textarea";
import { Icon } from "@/lib/icon";
import { Focus } from "@/lib/focus";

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

const ICONS = [clockStrokeIcon, videoCameraStrokeIcon, globeStrokeIcon];

const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

/** Book a meeting in two steps: a day with its free times, then who comes. Weekends and past days are off. */
@Component({
  selector: "app-book-meeting",
  imports: [Avatar, AvatarFallback, Button, Calendar, Focus, Icon, Input, Label, TagInput, Textarea],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-240 @container">
      <div class="grid rounded-lg border border-line bg-bg @lg:grid-cols-[16rem_1fr]">
        <div class="flex flex-col gap-4 border-b border-line p-4 @sm:p-6 @lg:border-r @lg:border-b-0">
          <div class="flex items-center gap-2 text-small text-fg-muted">
            <span liteAvatar [size]="32">
              <span liteAvatarFallback>{{ content.initials }}</span> </span
            >{{ content.host }}
          </div>
          <div>
            <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
            <p class="mt-1 text-small text-fg-muted">{{ content.text }}</p>
          </div>
          <ul class="flex flex-wrap gap-x-5 gap-y-2 text-small text-fg-muted @lg:flex-col">
            @for (fact of content.facts; track fact; let i = $index) {
              <li class="flex items-center gap-2"><svg [liteIcon]="ICONS[i]" class="size-4"></svg>{{ fact }}</li>
            }
          </ul>
        </div>
        @if (booked()) {
          <div role="status" class="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <svg [liteIcon]="checkCircleStrokeIcon" class="size-10 text-success"></svg>
            <h3 class="text-h5 font-semibold">{{ content.booked }}</h3>
            <p class="text-small font-medium">{{ day.format(date()) }}, {{ time() }}</p>
            <p class="text-small text-fg-muted">{{ content.bookedText(booked()) }}</p>
            <button liteButton size="sm" variant="ghost" class="mt-2" liteFocus (click)="reset()">{{ content.change }}</button>
          </div>
        } @else if (time()) {
          <form class="flex flex-col gap-4 p-4 @sm:p-6" (submit)="onFormSubmit($event)">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-small font-semibold">{{ day.format(date()) }}, {{ time() }}</h3>
              <button liteButton type="button" size="sm" variant="ghost" (click)="reset()">
                <svg [liteIcon]="arrowLeftStrokeIcon"></svg>{{ content.back }}
              </button>
            </div>
            <div class="grid gap-4 @min-[30rem]:grid-cols-2">
              <div class="flex flex-col gap-1.5">
                <label liteLabel for="book-meeting-name">{{ content.name }}</label>
                <input liteInput id="book-meeting-name" name="name" autocomplete="name" required liteFocus />
              </div>
              <div class="flex flex-col gap-1.5">
                <label liteLabel for="book-meeting-email">{{ content.email }}</label>
                <input liteInput id="book-meeting-email" name="email" type="email" autocomplete="email" required />
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label liteLabel for="book-meeting-guests">{{ content.guests }}</label>
              <div
                liteTagInput
                id="book-meeting-guests"
                name="guests"
                pattern="[^@ ]+@[^@ ]+\\.[^@ ]+"
                aria-describedby="book-meeting-hint"
              ></div>
              <p id="book-meeting-hint" class="text-caption text-fg-muted">{{ content.guestsHint }}</p>
            </div>
            <div class="flex flex-col gap-1.5">
              <label liteLabel for="book-meeting-notes">{{ content.notes }}</label>
              <textarea liteTextarea id="book-meeting-notes" name="notes" [rows]="3"></textarea>
            </div>
            <button liteButton type="submit" class="self-end">{{ content.book }}</button>
          </form>
        } @else {
          <div class="grid gap-6 p-4 @min-[36rem]:grid-cols-[auto_1fr] @sm:p-6">
            <div
              liteCalendar
              class="justify-self-center"
              mode="single"
              required
              [today]="content.today"
              [defaultMonth]="content.start"
              [value]="date()"
              (valueChange)="date.set($event ?? date())"
              [disabled]="[{ before: content.today }, { dayOfWeek: [0, 6] }]"
            ></div>
            <section aria-labelledby="book-meeting-times" class="flex flex-col gap-3">
              <div>
                <h3 id="book-meeting-times" class="text-small font-semibold">{{ content.pick }}</h3>
                <p aria-live="polite" class="text-caption text-fg-muted">{{ day.format(date()) }}</p>
              </div>
              <ul class="grid grid-cols-2 gap-2 @min-[24rem]:grid-cols-3 @min-[36rem]:grid-cols-2">
                @for (option of times(); track option) {
                  <li class="flex">
                    <button liteButton size="sm" variant="secondary" class="w-full" (click)="time.set(option)">{{ option }}</button>
                  </li>
                }
              </ul>
            </section>
          </div>
        }
      </div>
    </div>
  `,
})
export class BookMeeting {
  protected readonly date = signal(content.start);
  protected readonly time = signal<string | null>(null);
  protected readonly booked = signal("");
  protected readonly times = computed(() =>
    content.times.filter((option) => this.date().getDay() !== 5 || !content.taken.includes(option)),
  );
  protected reset() {
    this.time.set(null);
    this.booked.set("");
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.booked.set(String(new FormData(event.currentTarget as HTMLFormElement).get("email")));
  }
  protected readonly content = content;
  protected readonly ICONS = ICONS;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly day = day;
  protected readonly arrowLeftStrokeIcon = arrowLeftStrokeIcon;
}
