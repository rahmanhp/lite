import { Component, signal } from "@angular/core";
import { checkCircleStrokeIcon, lockStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Link } from "@/components/ui/link";
import { Textarea } from "@/components/ui/textarea";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "You need access",
  text: "“Brand refresh” is only open to the people on the project.",
  initials: "RH",
  owner: "Rahman Haryanto",
  ownerText: "Owner, can give you access",
  note: "Note",
  placeholder: "Say why you need it (optional)",
  request: "Request access",
  sent: "Request sent",
  sentText: "Rahman gets an email now. We will tell you when there is an answer.",
  account: "Signed in as ana@example.com.",
  change: "Use another account",
} as const;

/** A page people cannot open yet: why, who can change it, and a request with a note. */
@Component({
  selector: "app-access-denied",
  imports: [Avatar, AvatarFallback, Button, Card, Field, FieldControl, FieldLabel, Icon, Link, Textarea],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-105 gap-5 p-6">
      <span class="flex size-10 items-center justify-center rounded-lg bg-muted text-fg-muted">
        <svg [liteIcon]="lockStrokeIcon" class="size-5"></svg>
      </span>
      <div class="flex flex-col gap-1">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.text }}</p>
      </div>
      <div class="flex items-center gap-3">
        <span liteAvatar aria-hidden="true">
          <span liteAvatarFallback>{{ content.initials }}</span>
        </span>
        <div>
          <p class="text-small font-medium">{{ content.owner }}</p>
          <p class="text-caption text-fg-muted">{{ content.ownerText }}</p>
        </div>
      </div>
      @if (!sent()) {
        <form class="flex flex-col gap-4" (submit)="onFormSubmit($event)">
          <div liteField>
            <label liteFieldLabel>{{ content.note }}</label>
            <textarea liteFieldControl liteTextarea [rows]="3" [attr.placeholder]="content.placeholder"></textarea>
          </div>
          <button liteButton type="submit">{{ content.request }}</button>
        </form>
      }
      <div role="status" class="empty:hidden">
        @if (sent()) {
          <div class="flex gap-3 rounded-lg bg-success-subtle p-4">
            <svg [liteIcon]="checkCircleStrokeIcon" class="mt-0.5 size-4.5 shrink-0 text-success"></svg>
            <div>
              <p class="text-small font-semibold">{{ content.sent }}</p>
              <p class="text-small text-fg-muted">{{ content.sentText }}</p>
            </div>
          </div>
        }
      </div>
      <p class="text-caption text-fg-muted">
        {{ content.account }}&ngsp;<a liteLink href="#" class="text-caption">{{ content.change }}</a>
      </p>
    </div>
  `,
})
export class AccessDenied {
  protected readonly sent = signal(false);
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.sent.set(true);
  }
  protected readonly lockStrokeIcon = lockStrokeIcon;
  protected readonly content = content;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
}
