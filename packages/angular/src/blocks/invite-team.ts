import { Component, ElementRef, signal, viewChild } from "@angular/core";
import { cancelStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf } from "@/lib/reactive";

/** Example content: replace it with your own. */
const content = {
  title: "Invite your team",
  lead: "They will get an email with a link to join.",
  email: (n: number) => `Email of person ${n}`,
  role: (n: number) => `Role of person ${n}`,
  remove: (n: number) => `Remove person ${n}`,
  placeholder: "name@example.com",
  roles: { viewer: "Viewer", editor: "Editor", admin: "Admin" },
  add: "Add another",
  skip: "Skip for now",
  send: "Send invites",
} as const;

/** One row per person with an email and a role, and a way to do it later. */
@Component({
  selector: "app-invite-team",
  imports: [Button, Card, Icon, IconButton, Input, Portal, Select, SelectContent, SelectItem, SelectTrigger, SelectValue],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-130 gap-5 p-6 @container">
      <div class="flex flex-col gap-1">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <form class="flex flex-col gap-4" (submit)="$event.preventDefault()">
        <ul #listRef class="flex flex-col gap-3">
          @for (row of rows(); track row; let i = $index) {
            <li class="flex flex-wrap items-center gap-2">
              <input
                liteInput
                type="email"
                [aria-label]="content.email(i + 1)"
                [attr.placeholder]="content.placeholder"
                class="w-full min-w-0 @min-[24rem]:w-auto @min-[24rem]:flex-1"
              />
              <ng-container liteSelect value="editor">
                <button liteSelectTrigger [aria-label]="content.role(i + 1)" class="flex-1 @min-[24rem]:w-28 @min-[24rem]:flex-none">
                  <span liteSelectValue></span>
                </button>
                <div *litePortal liteSelectContent>
                  @for (item of Object.entries(content.roles); track item[0]) {
                    @let value = item[0]; @let label = item[1];
                    <div liteSelectItem [value]="value">{{ label }}</div>
                  }
                </div>
              </ng-container>
              @if (rows().length > 1) {
                <button liteIconButton size="sm" [aria-label]="content.remove(i + 1)" class="shrink-0 text-fg-muted" (click)="remove(row)">
                  <svg [liteIcon]="cancelStrokeIcon"></svg>
                </button>
              }
            </li>
          }
        </ul>
        <button liteButton variant="ghost" size="sm" class="self-start text-link" (click)="add()">
          <svg [liteIcon]="plusStrokeIcon"></svg>{{ content.add }}
        </button>
        <div class="flex flex-wrap justify-end gap-3">
          <button liteButton variant="ghost">{{ content.skip }}</button>
          <button liteButton type="submit">{{ content.send }}</button>
        </div>
      </form>
    </div>
  `,
})
export class InviteTeam {
  protected readonly rows = signal([0, 1]);
  private next = 2;
  private readonly listRef = viewChild<unknown, ElementRef<HTMLUListElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  protected add() {
    this.rows.set([...this.rows(), this.next]);
    this.next += 1;
  }
  protected remove(row: number) {
    this.rows.set(this.rows().filter((other) => other !== row));
    // The removed button had the focus: keep it in the list.
    this.list()?.querySelector("input")?.focus();
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  protected readonly plusStrokeIcon = plusStrokeIcon;
}
