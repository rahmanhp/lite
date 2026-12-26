import { afterRenderEffect, Component, computed, signal } from "@angular/core";
import { cloudCheckStrokeIcon, wifiSlashStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  offline: { title: "You are offline", text: "Keep working. We save your changes here and send them later.", action: "Reconnect" },
  syncing: { title: "Back online", text: "Sending your changes…", action: "Sending" },
  online: { title: "Everything is saved", text: "All your changes are up to date.", action: "Go offline" },
  changes: "Changes on this device",
  items: [
    { name: "Website redesign", text: "Edited 2 minutes ago" },
    { name: "Q3 report", text: "Edited 10 minutes ago" },
    { name: "Meeting notes", text: "Created 12 minutes ago" },
  ],
  waiting: "Waiting",
  saved: "Saved",
} as const;

/** Offline without panic: work goes on, the waiting changes are listed, and they are sent when the connection is back. */
@Component({
  selector: "app-offline",
  imports: [Badge, Button, Card, Icon, Spinner],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-130 gap-0 overflow-hidden p-0">
      <div
        [class]="
          cn('flex flex-wrap items-center gap-x-3 gap-y-3 p-4 transition-colors', online() ? 'bg-success-subtle' : 'bg-warning-subtle')
        "
      >
        <span [class]="online() ? 'text-success' : 'text-warning'">
          @if (status() === "offline") {
            <svg [liteIcon]="wifiSlashStrokeIcon" class="size-5"></svg>
          }
          @if (status() === "syncing") {
            <svg liteSpinner [size]="16" aria-hidden="true" class="text-current"></svg>
          }
          @if (online()) {
            <svg [liteIcon]="cloudCheckStrokeIcon" class="size-5"></svg>
          }
        </span>
        <div role="status" class="min-w-40 flex-1">
          <p class="text-small font-semibold">{{ text().title }}</p>
          <p class="text-small text-fg-muted">{{ text().text }}</p>
        </div>
        <button
          liteButton
          size="sm"
          variant="secondary"
          [aria-disabled]="status() === 'syncing' || undefined"
          (click)="status.set(status() === 'offline' ? 'syncing' : status() === 'online' ? 'offline' : status())"
        >
          {{ text().action }}
        </button>
      </div>
      <section aria-labelledby="offline-changes" class="p-4">
        <h3 id="offline-changes" class="text-caption font-medium text-fg-muted">{{ content.changes }}</h3>
        <ul class="divide-y divide-line">
          @for (item of content.items; track item.name) {
            <li class="flex items-center justify-between gap-3 py-3">
              <div class="min-w-0">
                <p class="text-small font-medium">{{ item.name }}</p>
                <p class="text-caption text-fg-muted">{{ item.text }}</p>
              </div>
              <span liteBadge [variant]="online() ? 'success' : 'secondary'">{{ online() ? content.saved : content.waiting }}</span>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class Offline {
  // In an app, follow the `online` and `offline` events of the window instead of the button.
  protected readonly status = signal<"offline" | "syncing" | "online">("offline");
  protected readonly text = computed(() => content[this.status()]);
  protected readonly online = computed(() => this.status() === "online");
  protected readonly cn = cn;
  protected readonly wifiSlashStrokeIcon = wifiSlashStrokeIcon;
  protected readonly cloudCheckStrokeIcon = cloudCheckStrokeIcon;
  protected readonly content = content;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (this.status() !== "syncing") return;
      const timer = setTimeout(() => this.status.set("online"), 1500);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
