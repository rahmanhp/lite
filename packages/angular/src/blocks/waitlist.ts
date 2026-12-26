import { Component, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { CopyField } from "@/components/ui/copy-field";
import { Countdown } from "@/components/ui/countdown";
import { Input } from "@/components/ui/input";

/** Example content: replace it with your own. */
const content = {
  title: "Something quiet is coming",
  lead: "A calm place for your notes, on every device you own. Join the list and get in first.",
  opens: "Opens on 2 March 2027, 9:00 in Jakarta",
  date: "2027-03-02T09:00:00+07:00",
  open: "We are open. Come in.",
  field: "Email address",
  placeholder: "you@example.com",
  join: "Join the waitlist",
  note: "One letter when we open. Nothing else.",
  error: "Enter an email address, such as you@example.com.",
  joined: "You are on the list",
  joinedText: "Your place is 1,284. Every friend who joins with your link moves you up by ten.",
  link: "Your link",
  url: "https://example.com/r/7k2p",
} as const;

/** A page before the launch: the date, one field, and a link to share once people are on the list. */
@Component({
  selector: "app-waitlist",
  imports: [Button, CopyField, Countdown, Input],
  host: { class: "contents" },
  template: `
    <section class="flex w-full flex-col items-center gap-6 rounded-xl border border-line bg-surface px-5 py-12 text-center @container">
      <div class="flex max-w-130 flex-col gap-3">
        <h2 class="text-h2 font-semibold text-balance">{{ content.title }}</h2>
        <p class="text-body text-fg-muted">{{ content.lead }}</p>
      </div>
      <div class="flex flex-col items-center gap-2">
        <div liteCountdown [to]="content.date" [labels]="{ ended: content.open }"></div>
        <p class="text-caption text-fg-muted">{{ content.opens }}</p>
      </div>
      @if (state() === "done") {
        <div role="status" class="flex w-full max-w-100 flex-col gap-3">
          <p class="text-h6 font-semibold">{{ content.joined }}</p>
          <p class="text-small text-fg-muted">{{ content.joinedText }}</p>
          <div liteCopyField [aria-label]="content.link" [value]="content.url"></div>
        </div>
      } @else {
        <form novalidate class="w-full max-w-110" (submit)="onFormSubmit($event)">
          <div class="flex flex-wrap gap-2">
            <input
              liteInput
              type="email"
              autocomplete="email"
              [aria-label]="content.field"
              [aria-invalid]="state() === 'error'"
              aria-describedby="waitlist-note"
              [attr.placeholder]="content.placeholder"
              [value]="email()"
              (input)="onInputInput($event)"
              class="min-w-45 flex-1"
            />
            <button liteButton type="submit" class="grow @min-[24rem]:grow-0">{{ content.join }}</button>
          </div>
          <p
            id="waitlist-note"
            aria-live="polite"
            [class]="state() === 'error' ? 'mt-2 text-caption text-danger' : 'mt-2 text-caption text-fg-muted'"
          >
            {{ state() === "error" ? content.error : content.note }}
          </p>
        </form>
      }
    </section>
  `,
})
export class Waitlist {
  protected readonly email = signal("");
  protected readonly state = signal<"idle" | "error" | "done">("idle");
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.state.set(/^\S+@\S+\.\S+$/.test(this.email().trim()) ? "done" : "error");
  }
  protected onInputInput(event: Event) {
    this.email.set((event.target as HTMLInputElement).value);
    this.state.set("idle");
  }
  protected readonly content = content;
}
