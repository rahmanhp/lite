import { Component, signal } from "@angular/core";
import { checkStrokeIcon, plusStrokeIcon, signOutStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Accounts",
  accounts: [
    { initials: "AP", name: "Ana Putri", email: "ana@example.com", signedOut: false },
    { initials: "LD", name: "Lite Design", email: "ana@lite.design", signedOut: false },
    { initials: "SB", name: "Studio Biru", email: "hello@studiobiru.com", signedOut: true },
  ],
  signedOut: "Signed out",
  add: "Add another account",
  signOut: "Sign out of all accounts",
} as const;

const row = "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-small transition-colors hover:bg-muted";

/** Every account on this device, the one in use marked, and ways to add one or leave them all. */
@Component({
  selector: "app-account-switcher",
  imports: [Avatar, AvatarFallback, Badge, Card, Icon, Separator],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-90 gap-1 p-2">
      <h2 class="px-3 py-2 text-caption font-medium text-fg-muted">{{ content.title }}</h2>
      <ul class="flex flex-col gap-0.5">
        @for (account of content.accounts; track account.email) {
          <li>
            <button
              type="button"
              [attr.aria-current]="account.email === current() || undefined"
              (click)="current.set(account.email)"
              [class]="row"
            >
              <span liteAvatar aria-hidden="true">
                <span liteAvatarFallback>{{ account.initials }}</span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate font-medium">{{ account.name }}</span>
                <span class="block truncate text-caption text-fg-muted">{{ account.email }}</span>
              </span>
              @if (account.email === current()) {
                <svg [liteIcon]="checkStrokeIcon" class="size-4 shrink-0 text-link"></svg>
              } @else if (account.signedOut) {
                <span liteBadge variant="secondary">{{ content.signedOut }}</span>
              }
            </button>
          </li>
        }
      </ul>
      <div liteSeparator class="my-1"></div>
      <button type="button" [class]="row">
        <svg [liteIcon]="plusStrokeIcon" class="mx-2 size-4 shrink-0 text-fg-muted"></svg>{{ content.add }}
      </button>
      <button type="button" [class]="row">
        <svg [liteIcon]="signOutStrokeIcon" class="mx-2 size-4 shrink-0 text-fg-muted"></svg>{{ content.signOut }}
      </button>
    </div>
  `,
})
export class AccountSwitcher {
  protected readonly current = signal<string>(content.accounts[0].email);
  protected readonly content = content;
  protected readonly row = row;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly signOutStrokeIcon = signOutStrokeIcon;
}
