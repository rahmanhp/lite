import { Component } from "@angular/core";
import { arrowUpCircleStrokeIcon, checkStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Update to keep going",
  text: "This version no longer works with our servers. Your work is saved and will be here after the update.",
  versions: "Version 4.2 to 5.0",
  news: "What is new",
  items: ["Projects open twice as fast", "Comments on any file", "Fixes for lost connections"],
  update: "Update now",
  size: "38 MB, takes about a minute",
  help: "Trouble updating?",
  support: "Get help",
} as const;

@Component({
  selector: "app-update-required",
  imports: [Button, Card, Icon, Link],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-105 gap-5 p-6">
      <span class="flex size-12 items-center justify-center rounded-lg bg-primary-subtle text-link">
        <svg [liteIcon]="arrowUpCircleStrokeIcon" class="size-6"></svg>
      </span>
      <div class="flex flex-col gap-1">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.text }}</p>
      </div>
      <div class="flex flex-col gap-3 rounded-lg bg-surface p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-small font-semibold">{{ content.news }}</h3>
          <span class="text-caption text-fg-muted">{{ content.versions }}</span>
        </div>
        <ul class="flex flex-col gap-2">
          @for (item of content.items; track item) {
            <li class="flex items-center gap-2 text-small">
              <svg [liteIcon]="checkStrokeIcon" class="size-4 shrink-0 text-success"></svg>&ngsp;{{ item }}
            </li>
          }
        </ul>
      </div>
      <div class="flex flex-col gap-2 text-center">
        <button liteButton class="w-full">{{ content.update }}</button>
        <p class="text-caption text-fg-muted">{{ content.size }}</p>
      </div>
      <p class="text-center text-caption text-fg-muted">
        {{ content.help }}&ngsp;<a liteLink href="#" class="text-caption">{{ content.support }}</a>
      </p>
    </div>
  `,
})
export class UpdateRequired {
  protected readonly arrowUpCircleStrokeIcon = arrowUpCircleStrokeIcon;
  protected readonly content = content;
  protected readonly checkStrokeIcon = checkStrokeIcon;
}
