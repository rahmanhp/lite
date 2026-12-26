import { Component, computed, signal } from "@angular/core";
import { chevronDownStrokeIcon, chevronUpStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { Render } from "@/lib/render";

/** Example content: replace it with your own. */
const content = {
  title: "Customers",
  lead: "Open one to see the details. The list stays where it is.",
  statuses: { active: "Active", trial: "Trial", paused: "Paused" },
  fields: { status: "Status", plan: "Plan", owner: "Owner", since: "Customer since" },
  activity: "Latest activity",
  position: (at: number, total: number) => `${at} of ${total}`,
  previous: "Previous customer",
  next: "Next customer",
  close: "Close",
  message: "Send message",
  edit: "Edit",
  customers: [
    {
      initials: "SB",
      name: "Studio Biru",
      email: "hello@studiobiru.com",
      status: "active",
      plan: "Team, 12 seats",
      owner: "Ana Putri",
      since: "March 2025",
      activity: ["Paid the December invoice, yesterday", "Added 2 seats, 12 December"],
    },
    {
      initials: "KN",
      name: "Kopi Nusantara",
      email: "team@kopinusantara.com",
      status: "trial",
      plan: "Team, 5 seats",
      owner: "Dina Kusuma",
      since: "December 2026",
      activity: ["Invited 3 people, today", "Started a trial, 20 December"],
    },
    {
      initials: "RT",
      name: "Rute Timur",
      email: "ops@rutetimur.com",
      status: "paused",
      plan: "Free",
      owner: "Bima Surya",
      since: "June 2024",
      activity: ["Paused the plan, 1 December", "Asked for an invoice, 28 November"],
    },
  ],
} as const;

const TONES = { active: "success", trial: "secondary", paused: "warning" } as const;

const { customers, fields } = content;

/** A list that opens each record in a side panel, with buttons to go to the previous and next one. */
@Component({
  selector: "app-record-panel",
  imports: [
    Render,
    Avatar,
    AvatarFallback,
    Badge,
    Button,
    Icon,
    IconButton,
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
    <div class="flex w-full max-w-160 flex-col gap-4">
      <div>
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <ul class="divide-y divide-line overflow-hidden rounded-lg border border-line bg-bg">
        @for (item of customers; track item.name; let i = $index) {
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              (click)="at.set(i); open.set(true)"
              class="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:-outline-offset-2"
            >
              <span liteAvatar aria-hidden="true">
                <span liteAvatarFallback>{{ item.initials }}</span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-small font-medium">{{ item.name }}</span>
                <span class="block truncate text-caption text-fg-muted">{{ item.email }}</span>
              </span>
              <span liteBadge [variant]="TONES[item.status]">{{ content.statuses[item.status] }}</span>
            </button>
          </li>
        }
      </ul>
      <ng-template #statusContent>
        <span liteBadge [variant]="TONES[customer().status]">{{ content.statuses[customer().status] }}</span>
      </ng-template>
      <ng-container liteSheet [(open)]="open">
        <div *litePortal liteSheetContent [closeLabel]="content.close" class="gap-6">
          <div liteSheetHeader>
            <h2 liteSheetTitle>{{ customer().name }}</h2>
            <p liteSheetDescription>{{ customer().email }}</p>
          </div>
          <div class="flex items-center gap-1">
            <button
              liteIconButton
              size="sm"
              [aria-label]="content.previous"
              [attr.disabled]="at() === 0 ? '' : null"
              (click)="at.set(at() - 1)"
            >
              <svg [liteIcon]="chevronUpStrokeIcon"></svg>
            </button>
            <button
              liteIconButton
              size="sm"
              [aria-label]="content.next"
              [attr.disabled]="at() === customers.length - 1 ? '' : null"
              (click)="at.set(at() + 1)"
            >
              <svg [liteIcon]="chevronDownStrokeIcon"></svg>
            </button>
            <p role="status" class="ml-1 text-caption text-fg-muted">{{ content.position(at() + 1, customers.length) }}</p>
          </div>
          <dl class="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-small">
            @for (
              item of [
                [fields.status, statusContent],
                [fields.plan, customer().plan],
                [fields.owner, customer().owner],
                [fields.since, customer().since],
              ];
              track item[0]
            ) {
              @let label = item[0]; @let value = item[1];
              <div class="contents">
                <dt class="text-fg-muted">{{ label }}</dt>
                <dd>
                  <ng-container *liteRender="value; let text">{{ text }}</ng-container>
                </dd>
              </div>
            }
          </dl>
          <section aria-labelledby="record-activity" class="border-t border-line pt-4">
            <h3 id="record-activity" class="text-small font-semibold">{{ content.activity }}</h3>
            <ul class="mt-2 flex flex-col gap-2 text-small text-fg-muted">
              @for (item of customer().activity; track $index) {
                <li>{{ item }}</li>
              }
            </ul>
          </section>
          <div liteSheetFooter>
            <button liteButton variant="secondary">{{ content.edit }}</button>
            <button liteButton>{{ content.message }}</button>
          </div>
        </div>
      </ng-container>
    </div>
  `,
})
export class RecordPanel {
  protected readonly open = signal(false);
  // Kept while the panel closes, so its content does not disappear before the panel does.
  protected readonly at = signal(0);
  protected readonly customer = computed(() => customers[this.at()]);
  protected readonly content = content;
  protected readonly customers = customers;
  protected readonly TONES = TONES;
  protected readonly chevronUpStrokeIcon = chevronUpStrokeIcon;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  protected readonly fields = fields;
}
