import { Component } from "@angular/core";
import { checkCircleStrokeIcon, chevronRightStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Finish setting up",
  progress: (done: number, total: number) => `${done} of ${total} done`,
  done: "Done",
  items: [
    { title: "Create your account", text: "Done", done: true },
    { title: "Duplicate a Figma kit", text: "Done", done: true },
    { title: "Invite your team", text: "Share a link or send emails", done: false },
    { title: "Publish your library", text: "Make components available to every file", done: false },
  ],
} as const;

const done = content.items.filter((item) => item.done).length;

@Component({
  selector: "app-checklist",
  imports: [Card, Icon, Progress],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-130 gap-5 p-6">
      <div class="flex flex-col gap-3">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <div
          liteProgress
          [value]="(done / content.items.length) * 100"
          [aria-label]="content.progress(done, content.items.length)"
          class="max-w-60"
        ></div>
        <p class="text-small text-fg-muted">{{ content.progress(done, content.items.length) }}</p>
      </div>
      <ul class="flex flex-col gap-2">
        @for (item of content.items; track item.title) {
          @if (item.done) {
            <li class="flex items-start gap-3 px-3 py-2">
              <svg [liteIcon]="checkCircleStrokeIcon" class="mt-0.5 size-4.5 shrink-0 text-success"></svg>
              <div>
                <p class="text-small font-medium">{{ item.title }}</p>
                <p class="text-caption text-fg-muted">{{ content.done }}</p>
              </div>
            </li>
          } @else {
            <li>
              <a href="#" class="flex items-center gap-3 rounded-md border border-line px-3 py-2.5 transition-colors hover:bg-muted">
                <svg [liteIcon]="plusStrokeIcon" class="size-4.5 shrink-0 text-fg-muted"></svg>
                <span class="flex-1">
                  <span class="block text-small font-medium">{{ item.title }}</span>
                  <span class="block text-caption text-fg-muted">{{ item.text }}</span>
                </span>
                <svg [liteIcon]="chevronRightStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>
              </a>
            </li>
          }
        }
      </ul>
    </div>
  `,
})
export class Checklist {
  protected readonly content = content;
  protected readonly done = done;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
}
