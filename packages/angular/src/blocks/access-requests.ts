import { Component, computed, signal } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Access requests",
  waiting: (count: number) => (count ? `${count} waiting for you` : "Nothing is waiting for you."),
  roles: { viewer: "Can view", editor: "Can edit" },
  role: (name: string) => `Access for ${name}`,
  approve: "Approve",
  decline: "Decline",
  approveName: (name: string) => `Approve ${name}`,
  declineName: (name: string) => `Decline ${name}`,
  approved: "Approved",
  declined: "Declined",
  undo: "Undo",
  undoName: (name: string) => `Undo for ${name}`,
  requests: [
    {
      initials: "DK",
      name: "Dina Kusuma",
      project: "Brand refresh",
      time: "10 minutes ago",
      note: "I am writing the launch page and need the final logo.",
      role: "viewer",
    },
    { initials: "BS", name: "Bima Surya", project: "Mobile app", time: "Yesterday", note: "Joining the team on Monday.", role: "editor" },
    { initials: "NL", name: "Nadia Lestari", project: "Q3 report", time: "2 days ago", note: "", role: "viewer" },
  ],
} as const;

type Answer = "approved" | "declined";

/** Requests to join a project, each with its reason: pick the access, approve or decline, and undo a slip. */
@Component({
  selector: "app-access-requests",
  imports: [Avatar, AvatarFallback, Badge, Button, Card, Portal, Select, SelectContent, SelectItem, SelectTrigger, SelectValue],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-2 p-4 @container sm:p-6">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <p role="status" class="text-small text-fg-muted">{{ content.waiting(waiting()) }}</p>
      <ul class="divide-y divide-line">
        @for (request of content.requests; track request.name) {
          <li class="flex flex-wrap items-start gap-x-3 gap-y-3 py-4 last:pb-0">
            <span liteAvatar aria-hidden="true" [size]="40">
              <span liteAvatarFallback>{{ request.initials }}</span>
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-small">
                <span class="font-semibold">{{ request.name }}</span> · {{ request.project }}
              </p>
              <p class="text-caption text-fg-muted">{{ request.time }}</p>
              @if (request.note) {
                <p class="mt-2 text-small text-fg-muted">{{ request.note }}</p>
              }
            </div>
            <div class="flex w-full flex-wrap items-center gap-2 pl-13 @min-[34rem]:w-auto @min-[34rem]:pl-0">
              @if (answers()[request.name]) {
                <span liteBadge [variant]="answers()[request.name] === 'approved' ? 'success' : 'secondary'">{{
                  content[answers()[request.name]!]
                }}</span>
              } @else {
                <ng-container liteSelect [value]="request.role">
                  <button liteSelectTrigger size="sm" [aria-label]="content.role(request.name)" class="w-full @min-[34rem]:w-28">
                    <span liteSelectValue></span>
                  </button>
                  <div *litePortal liteSelectContent>
                    @for (item of Object.entries(content.roles); track item[0]) {
                      @let value = item[0]; @let label = item[1];
                      <div liteSelectItem [value]="value">{{ label }}</div>
                    }
                  </div>
                </ng-container>
              }
              <!-- Decline turns into Undo and keeps the focus. -->
              <button
                liteButton
                size="sm"
                [variant]="answers()[request.name] ? 'ghost' : 'secondary'"
                [aria-label]="answers()[request.name] ? content.undoName(request.name) : content.declineName(request.name)"
                (click)="answer(request.name, answers()[request.name] ? undefined : 'declined')"
              >
                {{ answers()[request.name] ? content.undo : content.decline }}
              </button>
              @if (!answers()[request.name]) {
                <button liteButton size="sm" [aria-label]="content.approveName(request.name)" (click)="answer(request.name, 'approved')">
                  {{ content.approve }}
                </button>
              }
            </div>
          </li>
        }
      </ul>
    </div>
  `,
})
export class AccessRequests {
  protected readonly answers = signal<Record<string, Answer | undefined>>({});
  protected readonly waiting = computed(() => content.requests.filter((request) => !this.answers()[request.name]).length);
  protected answer(name: string, answer?: Answer) {
    this.answers.set({ ...this.answers(), [name]: answer });
  }
  protected readonly content = content;
  protected readonly Object = Object;
}
