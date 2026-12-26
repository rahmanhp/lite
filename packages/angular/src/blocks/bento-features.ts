import { Component } from "@angular/core";
import {
  bellRingingStrokeIcon,
  calendarCheckStrokeIcon,
  checkCircleStrokeIcon,
  globeSimpleStrokeIcon,
  lockKeyStrokeIcon,
} from "@liteds/icons-angular";
import { AnimatedList } from "@/components/ui/animated-list";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { DotPattern } from "@/components/ui/dot-pattern";
import { Kbd } from "@/components/ui/kbd";
import { Sparkline } from "@/components/ui/sparkline";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";

/** Example content: replace it with your own. */
const content = {
  title: "Everything in one calm place",
  lead: "Five things people tell us they use every day.",
  news: {
    title: "Only news that matters",
    text: "Small things arrive together, so your phone stays quiet.",
    items: [
      { id: "review", icon: checkCircleStrokeIcon, text: "Bima approved the menu" },
      { id: "meeting", icon: calendarCheckStrokeIcon, text: "Design review moved to 10:00" },
      { id: "reminder", icon: bellRingingStrokeIcon, text: "The budget is due tomorrow" },
    ],
  },
  growth: {
    title: "See it grow",
    text: "Numbers you can read at a glance.",
    value: "12,480",
    change: "Up 18% this month",
    data: [4, 6, 5, 8, 7, 11, 10, 14, 13, 18],
  },
  keys: { title: "Fast hands", text: "Every action has a key.", keys: ["Ctrl", "K"] },
  safe: { title: "Safe by default", text: "Your data is locked on the way and at rest." },
  team: {
    title: "Together, wherever you are",
    text: "See who is here and work on the same page.",
    people: [
      { name: "Dina Kusuma", initials: "DK", place: "Jakarta" },
      { name: "Bima Surya", initials: "BS", place: "Bandung" },
      { name: "Tomas Berg", initials: "TB", place: "Oslo" },
    ],
  },
};

@Component({
  selector: "app-bento-features",
  imports: [AnimatedList, Avatar, AvatarFallback, BentoCard, BentoGrid, DotPattern, Icon, Item, Kbd, Sparkline],
  host: { class: "contents" },
  template: `
    <section class="flex w-full flex-col gap-8 py-6">
      <div class="flex flex-col items-center gap-2 text-center">
        <h2 class="text-h2 font-semibold text-balance">{{ content.title }}</h2>
        <p class="text-body text-fg-muted">{{ content.lead }}</p>
      </div>
      <div liteBentoGrid>
        <article liteBentoCard [rows]="2" [title]="content.news.title" [description]="content.news.text">
          <div class="flex size-full min-h-52 items-center p-4">
            <ul liteAnimatedList [interval]="700">
              @for (item of content.news.items; track item.id) {
                @let Icon = item.icon;
                @let text = item.text;
                <div *liteItem="item.id" class="flex items-center gap-3 rounded-lg border border-line bg-bg p-3 text-small shadow-sm">
                  <svg [liteIcon]="Icon" class="size-5 shrink-0 text-link"></svg>&ngsp;{{ text }}
                </div>
              }
            </ul>
          </div>
        </article>
        <article liteBentoCard [title]="content.growth.title" [description]="content.growth.text">
          <div class="flex w-full flex-col gap-3 p-5 pb-0">
            <div>
              <p class="text-h4 font-semibold tabular-nums">{{ content.growth.value }}</p>
              <p class="text-caption text-success">{{ content.growth.change }}</p>
            </div>
            <span liteSparkline [data]="content.growth.data" type="area" class="h-14 w-full"></span>
          </div>
        </article>
        <article liteBentoCard [title]="content.keys.title" [description]="content.keys.text">
          <div liteDotPattern></div>
          <span class="relative flex gap-2">
            @for (key of content.keys.keys; track key) {
              <kbd liteKbd class="h-10 min-w-10 px-3 text-body shadow-sm">{{ key }}</kbd>
            }
          </span>
        </article>
        <article liteBentoCard [title]="content.safe.title" [description]="content.safe.text">
          <span class="flex size-16 items-center justify-center rounded-xl bg-primary-subtle text-link">
            <svg [liteIcon]="lockKeyStrokeIcon" class="size-8"></svg>
          </span>
        </article>
        <article liteBentoCard [title]="content.team.title" [description]="content.team.text">
          <ul class="flex w-full flex-col gap-2 p-5 pb-0">
            @for (person of content.team.people; track person.name) {
              <li class="flex items-center gap-2 text-small">
                <span liteAvatar [size]="24" aria-hidden="true">
                  <span liteAvatarFallback>{{ person.initials }}</span>
                </span>
                <span class="min-w-0 flex-1 truncate">{{ person.name }}</span>
                <span class="flex items-center gap-1 text-caption text-fg-muted">
                  <svg [liteIcon]="globeSimpleStrokeIcon" class="size-3.5"></svg>&ngsp;{{ person.place }}</span
                >
              </li>
            }
          </ul>
        </article>
      </div>
    </section>
  `,
})
export class BentoFeatures {
  protected readonly content = content;
  protected readonly lockKeyStrokeIcon = lockKeyStrokeIcon;
  protected readonly globeSimpleStrokeIcon = globeSimpleStrokeIcon;
}
