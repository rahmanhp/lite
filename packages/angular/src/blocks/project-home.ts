import { Component } from "@angular/core";
import { checkCircleStrokeIcon, fileStrokeIcon, folderStrokeIcon, paperclipStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { PresenceBar } from "@/components/ui/presence-bar";
import { Progress } from "@/components/ui/progress";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { Icon } from "@/lib/icon";

const dina = { id: "dina", name: "Dina Kusuma" };

const bima = { id: "bima", name: "Bima Surya" };

const nadia = { id: "nadia", name: "Nadia Lestari" };

/** Example content: replace it with your own. */
const content = {
  title: "Website refresh",
  about: "A faster site with one clear path to a sign-up. Live on 16 January.",
  state: "On track",
  add: "New task",
  progress: "12 of 18 tasks done",
  done: 67,
  steps: "Milestones",
  milestones: [
    { title: "Design agreed", time: "4 Dec", state: "done" },
    { title: "First version to click", time: "18 Dec", state: "done" },
    { title: "Tests with customers", time: "8 Jan", state: "current", text: "Five people, 30 minutes each." },
    { title: "Go live", time: "16 Jan", state: "upcoming" },
  ] as const,
  activity: "What is new",
  files: "Files",
  allFiles: "All files",
  list: [
    { name: "Design", detail: "14 files", folder: true },
    { name: "Texts, final.txt", detail: "18 KB" },
    { name: "Test plan.pdf", detail: "240 KB" },
  ],
  people: [
    { ...dina, you: true, color: "blue", state: "active" },
    { ...bima, color: "green", state: "active" },
    { ...nadia, color: "amber", state: "idle" },
  ] as const,
};

const ACTIVITY = [
  {
    id: "1",
    person: bima,
    action: "finished Menu for small phones",
    time: "20 min ago",
    icon: { icon: checkCircleStrokeIcon },
    tone: "green",
    unread: true,
  },
  { id: "2", person: nadia, action: "added Test plan.pdf", time: "2 hours ago", icon: { icon: paperclipStrokeIcon }, tone: "blue" },
  { id: "3", person: dina, action: "moved the launch to 16 January", time: "Yesterday" },
] as const;

@Component({
  selector: "app-project-home",
  imports: [ActivityFeed, Badge, Button, Card, Icon, PageHeader, PresenceBar, Progress, Timeline, TimelineItem],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-240 flex-col gap-4 @container">
      <header
        litePageHeader
        as="h2"
        [title]="content.title"
        [description]="content.about"
        [status]="statusContent"
        [actions]="actionsContent"
      >
        <ng-template #statusContent>
          <span liteBadge variant="success">{{ content.state }}</span> </ng-template
        ><ng-template #actionsContent>
          <button litePresenceBar [people]="[...content.people]"></button>
          &ngsp;<button liteButton><svg [liteIcon]="plusStrokeIcon"></svg>{{ content.add }}</button>
        </ng-template>
      </header>
      <div liteCard>
        <div liteProgress [label]="content.progress" [value]="content.done"></div>
      </div>
      <div class="grid items-start gap-4 @md:grid-cols-2">
        <div liteCard>
          <h3 class="text-small font-semibold">{{ content.steps }}</h3>
          <div liteTimeline>
            @for (step of content.milestones; track step.title) {
              <li liteTimelineItem [title]="step.title" [time]="step.time" [state]="step.state" tone="blue">
                @if ("text" in step) {
                  {{ step.text }}
                }
              </li>
            }
          </div>
        </div>
        <div class="flex flex-col gap-4">
          <div liteCard>
            <h3 class="text-small font-semibold">{{ content.activity }}</h3>
            <div liteActivityFeed [items]="ACTIVITY.map((item) => ({ ...item }))"></div>
          </div>
          <div liteCard class="gap-2">
            <div class="flex items-center justify-between gap-3">
              <h3 class="text-small font-semibold">{{ content.files }}</h3>
              <button liteButton size="sm" variant="ghost" class="-mr-3">{{ content.allFiles }}</button>
            </div>
            <ul class="divide-y divide-line">
              @for (file of content.list; track file.name) {
                <li>
                  <a href="#" class="flex items-center gap-3 rounded-sm py-2.5 text-small transition-colors hover:text-link">
                    @if (file.folder) {
                      <svg [liteIcon]="folderStrokeIcon" class="size-5 text-fg-muted"></svg>
                    } @else {
                      <svg [liteIcon]="fileStrokeIcon" class="size-5 text-fg-muted"></svg>
                    }
                    <span class="min-w-0 flex-1 truncate font-medium">{{ file.name }}</span>
                    <span class="text-caption text-fg-muted">{{ file.detail }}</span>
                  </a>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProjectHome {
  protected readonly content = content;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly ACTIVITY = ACTIVITY;
  protected readonly folderStrokeIcon = folderStrokeIcon;
  protected readonly fileStrokeIcon = fileStrokeIcon;
}
