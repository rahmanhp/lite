import { Component, signal } from "@angular/core";
import { chatCircleStrokeIcon, checkCircleStrokeIcon, envelopeStrokeIcon, locationStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { Focus } from "@/lib/focus";

/** Example content: replace it with your own. */
const content = {
  title: "Talk to us",
  lead: "Tell us what you need. A person reads every message.",
  ways: [
    { title: "Email", text: "hello@example.com" },
    { title: "Chat", text: "Weekdays, 9:00 to 17:00" },
    { title: "Visit", text: "Jakarta, by appointment" },
  ],
  name: "Name",
  email: "Email",
  topic: "Topic",
  topics: { sales: "Plans and prices", support: "Help with the product", press: "Press", other: "Something else" },
  message: "Message",
  submit: "Send message",
  privacy: "We only use this to answer you.",
  privacyLink: "Privacy",
  sent: "Message sent",
  sentText: (email: string) => `We will answer at ${email} within one working day.`,
  again: "Write another one",
} as const;

const ICONS = [envelopeStrokeIcon, chatCircleStrokeIcon, locationStrokeIcon];

/** Ways to get in touch beside a short form. After sending, it says when an answer comes. */
@Component({
  selector: "app-contact",
  imports: [Button, Card, Focus, Icon, Input, Label, Link, Portal, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-240 @container">
      <div class="grid gap-8 @sm:grid-cols-2">
        <div>
          <h2 class="text-h2 font-semibold">{{ content.title }}</h2>
          <p class="mt-2 text-body text-fg-muted">{{ content.lead }}</p>
          <ul class="mt-6 flex flex-col gap-4">
            @for (way of content.ways; track way.title; let i = $index) {
              <li class="flex items-center gap-3">
                <span class="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link">
                  <svg [liteIcon]="ICONS[i]" class="size-5"></svg>
                </span>
                <div>
                  <p class="text-small font-semibold">{{ way.title }}</p>
                  <p class="text-small text-fg-muted">{{ way.text }}</p>
                </div>
              </li>
            }
          </ul>
        </div>
        <div liteCard>
          @if (sent()) {
            <div role="status" class="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
              <svg [liteIcon]="checkCircleStrokeIcon" class="size-10 text-success"></svg>
              <p class="text-h5 font-semibold">{{ content.sent }}</p>
              <p class="text-small text-fg-muted">{{ content.sentText(sent()) }}</p>
              <button liteButton size="sm" variant="ghost" class="mt-2" liteFocus (click)="sent.set('')">{{ content.again }}</button>
            </div>
          } @else {
            <form class="flex flex-col gap-4" (submit)="onFormSubmit($event)">
              <div class="flex flex-col gap-1.5">
                <label liteLabel for="contact-name">{{ content.name }}</label>
                <input liteInput id="contact-name" name="name" autocomplete="name" required />
              </div>
              <div class="flex flex-col gap-1.5">
                <label liteLabel for="contact-email">{{ content.email }}</label>
                <input liteInput id="contact-email" name="email" type="email" autocomplete="email" required />
              </div>
              <div class="flex flex-col gap-1.5">
                <label liteLabel for="contact-topic">{{ content.topic }}</label>
                <ng-container liteSelect name="topic" value="sales">
                  <button liteSelectTrigger id="contact-topic" class="w-full">
                    <span liteSelectValue></span>
                  </button>
                  <div *litePortal liteSelectContent>
                    @for (item of Object.entries(content.topics); track item[0]) {
                      @let value = item[0]; @let label = item[1];
                      <div liteSelectItem [value]="value">{{ label }}</div>
                    }
                  </div>
                </ng-container>
              </div>
              <div class="flex flex-col gap-1.5">
                <label liteLabel for="contact-message">{{ content.message }}</label>
                <textarea liteTextarea id="contact-message" name="message" [rows]="4" required></textarea>
              </div>
              <button liteButton type="submit">{{ content.submit }}</button>
              <p class="text-caption text-fg-muted">
                {{ content.privacy }}&ngsp;<a liteLink href="#" class="text-caption">{{ content.privacyLink }}</a>
              </p>
            </form>
          }
        </div>
      </div>
    </div>
  `,
})
export class Contact {
  protected readonly sent = signal("");
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.sent.set(String(new FormData(event.currentTarget as HTMLFormElement).get("email")));
  }
  protected readonly content = content;
  protected readonly ICONS = ICONS;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly Object = Object;
}
