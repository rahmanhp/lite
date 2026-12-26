import { Component, signal } from "@angular/core";
import { magnifyingStrokeIcon, usersStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Coachmark } from "@/components/ui/coachmark";
import { navigationDemo as c } from "@/content/navigation-demo";
import { Icon } from "@/lib/icon";
import { TOUR } from "./shared";

const t = c.coachmark;

@Component({
  selector: "app-coachmark-demo",
  imports: [Button, Coachmark, Icon],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-140 flex-col items-center gap-4">
      <div class="flex w-full flex-col gap-4 rounded-lg border border-line bg-bg p-4">
        <div class="flex items-center justify-between gap-2">
          <p class="text-body font-medium text-fg">{{ t.title }}</p>
          <span class="flex gap-2">
            <button liteButton id="tour-search" variant="secondary" size="sm" [aria-label]="t.search">
              <svg [liteIcon]="magnifyingStrokeIcon"></svg>
            </button>
            <button liteButton id="tour-create" size="sm">{{ t.create }}</button>
          </span>
        </div>
        <span aria-hidden="true" class="h-16 rounded-md bg-muted"></span>
        <button liteButton id="tour-members" variant="secondary" size="sm" class="self-start">
          <svg [liteIcon]="usersStrokeIcon"></svg>{{ t.members }}
        </button>
      </div>
      <button liteButton variant="secondary" (click)="onButtonClick()">{{ t.start }}</button>
      <p role="status" class="text-center text-small text-fg-muted">
        @if (done()) {
          {{ t.done }}
        }
      </p>
      <lite-coachmark
        [(open)]="open"
        (complete)="done.set(true)"
        [steps]="t.steps.map((step, i) => ({ ...step, target: TOUR[i] }))"
      ></lite-coachmark>
    </div>
  `,
})
export class CoachmarkDemo {
  protected readonly open = signal(false);
  protected readonly done = signal(false);
  protected onButtonClick() {
    this.done.set(false);
    this.open.set(true);
  }
  protected readonly t = t;
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly usersStrokeIcon = usersStrokeIcon;
  protected readonly TOUR = TOUR;
}
