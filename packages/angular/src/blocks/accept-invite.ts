import { Component } from "@angular/core";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  from: "RH",
  title: "Rahman invited you to Lite Design",
  text: "Join as an Editor to work on projects and libraries with the team.",
  members: "Ana, Dina, Bima and 9 others are here",
  initials: ["AP", "DK", "BS"],
  more: "+9",
  join: "Join workspace",
  decline: "Decline",
  account: "You are signed in as ana@example.com.",
  change: "Use another account",
} as const;

@Component({
  selector: "app-accept-invite",
  imports: [Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, Button, Card, Link],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-105 items-center gap-5 p-8 text-center">
      <span liteAvatar [size]="56" aria-hidden="true">
        <span liteAvatarFallback>{{ content.from }}</span>
      </span>
      <div class="flex flex-col gap-2">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.text }}</p>
      </div>
      <div class="flex flex-col items-center gap-2">
        <div liteAvatarGroup aria-hidden="true">
          @for (initials of content.initials; track initials) {
            <span liteAvatar>
              <span liteAvatarFallback>{{ initials }}</span>
            </span>
          }
          <span liteAvatarGroupCount>{{ content.more }}</span>
        </div>
        <p class="text-caption text-fg-muted">{{ content.members }}</p>
      </div>
      <div class="flex w-full flex-col gap-2">
        <button liteButton class="w-full">{{ content.join }}</button>
        <button liteButton variant="ghost" class="w-full">{{ content.decline }}</button>
      </div>
      <p class="text-caption text-fg-muted">
        {{ content.account }}&ngsp;<a liteLink href="#" class="text-caption">{{ content.change }}</a>
      </p>
    </div>
  `,
})
export class AcceptInvite {
  protected readonly content = content;
}
