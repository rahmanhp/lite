import { Component, computed, input, linkedSignal, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";
import { type DataTone, toneSoft } from "./data-utils";
import { fill } from "./input-utils";
import { PersonAvatar, type PickablePerson } from "./people-picker";

const LABELS = { feed: "Activity", more: "Show {count} more", unread: "New", empty: "Nothing has happened yet" };

export type ActivityItem = {
  id: string;
  /** Who did it. Left out for things that happen by themselves: then the icon stands alone. */
  person?: PickablePerson;
  /** What happened, after the name: "moved the launch to Friday". */
  action: Content;
  /** As people read it: "9:41 AM". */
  time: string;
  dateTime?: string;
  /** Items with the same day sit under one heading: "Today". */
  day?: string;
  /** The kind of thing that happened, in a corner of the picture. */
  icon?: Content;
  tone?: DataTone;
  /** More under the line, such as the comment that was written. */
  detail?: Content;
  unread?: boolean;
};

/** What people did, newest first and by day. New items come in at the top. */
@Component({
  selector: "[liteActivityFeed]",
  imports: [Button, PersonAvatar, Render],
  host: { "data-slot": "activity-feed", role: "group", "[attr.aria-label]": "ariaLabel() ?? l().feed", "[class]": "classes()" },
  template: `
    @if (items().length === 0) {
      <p class="py-10 text-center text-small text-fg-muted">{{ l().empty }}</p>
    }
    @for (group of groups(); track group.day ?? $index; let g = $index) {
      <div class="flex flex-col gap-3">
        @if (group.day) {
          <h4 class="text-caption font-semibold text-fg-muted">{{ group.day }}</h4>
        }
        <ul role="list" class="flex flex-col">
          @for (item of group.items; track item.id) {
            <li class="group/activity flex animate-message-in gap-3">
              <span class="flex shrink-0 flex-col items-center">
                <span class="relative flex">
                  @if (item.person) {
                    <span litePersonAvatar [person]="item.person" class="size-8 text-caption font-semibold"></span>
                  } @else {
                    <span
                      [class]="cn('flex size-8 items-center justify-center rounded-full [&_svg]:size-4', toneSoft[item.tone ?? 'neutral'])"
                    >
                      <ng-container *liteRender="item.icon; let text">{{ text }}</ng-container>
                    </span>
                  }
                  @if (item.person && item.icon) {
                    <span
                      [class]="
                        cn(
                          'absolute -right-1.5 -bottom-1.5 flex size-4 items-center justify-center rounded-full ring-2 ring-bg [&_svg]:size-2.5',
                          toneSoft[item.tone ?? 'neutral']
                        )
                      "
                    >
                      <ng-container *liteRender="item.icon; let text">{{ text }}</ng-container>
                    </span>
                  }
                </span>
                <span aria-hidden="true" class="my-1.5 w-px flex-1 bg-line group-last/activity:hidden"></span>
              </span>
              <div class="flex min-w-0 flex-1 flex-col gap-2 pt-1.5 pb-5 group-last/activity:pb-0">
                <div class="flex items-baseline justify-between gap-3">
                  <p
                    class="min-w-0 text-small wrap-anywhere text-fg-muted [&_a]:font-medium [&_a]:text-fg [&_a]:hover:underline [&_strong]:font-medium [&_strong]:text-fg"
                  >
                    @if (item.person) {
                      <strong>{{ item.person.name }}</strong>
                    }
                    <ng-container *liteRender="item.action; let text">{{ text }}</ng-container>
                  </p>
                  <span class="flex shrink-0 items-center gap-1.5 text-caption text-fg-muted">
                    <time [attr.datetime]="item.dateTime">{{ item.time }}</time>
                    @if (item.unread) {
                      <span class="size-2 rounded-full bg-primary">
                        <span class="sr-only">{{ l().unread }}</span>
                      </span>
                    }
                  </span>
                </div>
                @if (item.detail) {
                  <div class="rounded-md border border-line bg-surface px-3 py-2 text-small text-fg">
                    <ng-container *liteRender="item.detail; let text">{{ text }}</ng-container>
                  </div>
                }
              </div>
            </li>
          }
        </ul>
      </div>
    }
    @if (items().length > shown()) {
      <button liteButton size="sm" variant="secondary" (click)="shown.set(shown() + pageSize())" class="self-center">
        {{ fill(l().more, { count: Math.min(pageSize(), items().length - shown()) }) }}
      </button>
    }
  `,
})
export class ActivityFeed {
  /** Newest first. */
  readonly items = input.required<ActivityItem[]>();
  /** Items shown at first; a button shows more. */
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly shown = linkedSignal(() => this.pageSize());
  protected readonly groups = computed(() => {
    const days: { day?: string; items: ActivityItem[] }[] = [];
    for (const item of this.items().slice(0, this.shown())) {
      const last = days[days.length - 1];
      if (last && last.day === item.day) last.items.push(item);
      else days.push({ day: item.day, items: [item] });
    }
    return days;
  });
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-5 text-left", this.userClass()));
  protected readonly cn = cn;
  protected readonly toneSoft = toneSoft;
  protected readonly fill = fill;
  protected readonly Math = Math;
}
