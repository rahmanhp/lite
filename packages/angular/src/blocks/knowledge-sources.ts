import { afterRenderEffect, Component, signal } from "@angular/core";
import { bookOpenStrokeIcon, folderStrokeIcon, globeStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Knowledge",
  lead: "What the assistant can read when it answers.",
  add: "Add source",
  use: (name: string) => `Use ${name}`,
  statuses: { ready: "Up to date", syncing: "Reading", error: "Needs attention" },
  progress: (name: string) => `Reading ${name}`,
  retry: "Sign in again",
  sources: [
    { name: "Company handbook", ready: "42 pages, read today at 8:00", error: "", status: "ready", on: true },
    { name: "Project files", ready: "318 files, read just now", error: "", status: "syncing", on: true },
    {
      name: "Help center",
      ready: "96 articles, read just now",
      error: "The sign-in has expired, so answers may be out of date.",
      status: "error",
      on: true,
    },
  ],
} as const;

const ICONS = [bookOpenStrokeIcon, folderStrokeIcon, globeStrokeIcon];

const TONES = { ready: "success", syncing: "secondary", error: "warning" } as const;

type Status = keyof typeof TONES;

/** The places the assistant reads from, how fresh each one is, what is wrong with it, and a switch to leave it out. */
@Component({
  selector: "app-knowledge-sources",
  imports: [Badge, Button, Card, Icon, Progress, Switch],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-4 p-4 sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-col gap-1">
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <button liteButton size="sm"><svg [liteIcon]="plusStrokeIcon"></svg>{{ content.add }}</button>
      </div>
      <ul class="divide-y divide-line">
        @for (source of content.sources; track source.name; let i = $index) {
          <li class="flex items-start gap-3 py-4">
            <span class="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted">
              <svg [liteIcon]="ICONS[i]" class="size-5"></svg>
            </span>
            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
              <p class="flex flex-wrap items-center gap-2 text-small font-medium">
                {{ source.name }}<span liteBadge [variant]="TONES[status()[i]]">{{ content.statuses[status()[i]] }}</span>
              </p>
              @if (status()[i] === "syncing") {
                <div liteProgress [value]="done()[i]" [aria-label]="content.progress(source.name)" class="my-1 max-w-60"></div>
              }
              @if (status()[i] === "ready") {
                <p class="text-caption text-fg-muted">{{ source.ready }}</p>
              }
              @if (status()[i] === "error") {
                <p class="text-caption text-fg-muted">{{ source.error }}</p>
                <button
                  liteButton
                  size="sm"
                  variant="secondary"
                  class="self-start"
                  (click)="status.set(status().map((value, at) => (at === i ? 'syncing' : value)))"
                >
                  {{ content.retry }}
                </button>
              }
            </div>
            <button liteSwitch [checked]="source.on" [aria-label]="content.use(source.name)" class="mt-0.5 shrink-0"></button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class KnowledgeSources {
  protected readonly status = signal<Status[]>(content.sources.map((source) => source.status));
  protected readonly done = signal<number[]>(content.sources.map((_, i) => (i === 1 ? 60 : 0)));
  protected readonly content = content;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly ICONS = ICONS;
  protected readonly TONES = TONES;
  constructor() {
    // The example reads a little every moment. Use the progress of your own sync instead.
    afterRenderEffect((onCleanup) => {
      const at = this.status().indexOf("syncing");
      if (at < 0) return;
      const now = this.done();
      const timer = setTimeout(() => {
        if (now[at] < 100) this.done.set(now.map((value, i) => (i === at ? value + 10 : value)));
        else this.status.set(this.status().map((value, i) => (i === at ? "ready" : value)));
      }, 600);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
