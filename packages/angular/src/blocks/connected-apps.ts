import { Component, signal } from "@angular/core";
import { calendarStrokeIcon, chatCircleStrokeIcon, cloudStrokeIcon, gitBranchStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Connected apps",
  lead: "Bring your other tools in. You can disconnect them at any time.",
  connected: "Connected",
  connect: "Connect",
  disconnect: "Disconnect",
  label: (action: string, app: string) => `${action} ${app}`,
  on: (app: string) => `${app} is connected.`,
  off: (app: string) => `${app} is disconnected.`,
  apps: [
    { name: "Calendar", text: "Shows due dates next to your events.", on: true },
    { name: "Team chat", text: "Posts updates to a channel you choose.", on: true },
    { name: "Cloud storage", text: "Attaches files without uploading them again.", on: false },
    { name: "Code host", text: "Links branches and changes to tasks.", on: false },
  ],
} as const;

const ICONS = [calendarStrokeIcon, chatCircleStrokeIcon, cloudStrokeIcon, gitBranchStrokeIcon];

/** The apps you can link, what each one does, and whether it is on. Use logos from Lite Logos for real apps. */
@Component({
  selector: "app-connected-apps",
  imports: [Badge, Button, Card, Icon],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-4 p-4 sm:p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <ul class="divide-y divide-line">
        @for (app of content.apps; track app.name; let i = $index) {
          <li class="flex items-center gap-3 py-3">
            <span class="flex size-10 shrink-0 items-center justify-center rounded-md border border-line text-fg-muted">
              <svg [liteIcon]="ICONS[i]" class="size-5"></svg>
            </span>
            <div class="min-w-0 flex-1">
              <p class="flex flex-wrap items-center gap-2 text-small font-medium">
                {{ app.name }}&ngsp;
                @if (on()[i]) {
                  <span liteBadge variant="success">{{ content.connected }}</span>
                }
              </p>
              <p class="text-caption text-fg-muted">{{ app.text }}</p>
            </div>
            <button
              liteButton
              size="sm"
              [variant]="on()[i] ? 'ghost' : 'secondary'"
              [aria-label]="content.label(on()[i] ? content.disconnect : content.connect, app.name)"
              (click)="on.set(on().map((value, at) => (at === i ? !value : value))); message.set(on()[i] ? content.on(app.name) : content.off(app.name))"
            >
              {{ on()[i] ? content.disconnect : content.connect }}
            </button>
          </li>
        }
      </ul>
      <p role="status" class="sr-only">{{ message() }}</p>
    </div>
  `,
})
export class ConnectedApps {
  protected readonly on = signal<boolean[]>(content.apps.map((app) => app.on));
  protected readonly message = signal("");
  protected readonly content = content;
  protected readonly ICONS = ICONS;
}
