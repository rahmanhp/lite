import { Component } from "@angular/core";
import { sparkleStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Welcome to Lite, Rahman",
  lead: "Set up your workspace in three short steps. You can change everything later.",
  skip: "Skip for now",
  start: "Get started",
} as const;

@Component({
  selector: "app-welcome",
  imports: [Button, Card, Icon],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-120 items-center gap-5 p-8 text-center">
      <span class="flex size-12 items-center justify-center rounded-lg bg-muted text-link">
        <svg [liteIcon]="sparkleStrokeIcon" class="size-6"></svg>
      </span>
      <div class="flex flex-col gap-2">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-body text-fg-muted">{{ content.lead }}</p>
      </div>
      <div class="flex flex-wrap justify-center gap-3">
        <button liteButton variant="ghost">{{ content.skip }}</button>
        <button liteButton>{{ content.start }}</button>
      </div>
    </div>
  `,
})
export class Welcome {
  protected readonly sparkleStrokeIcon = sparkleStrokeIcon;
  protected readonly content = content;
}
