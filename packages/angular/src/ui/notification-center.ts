import { Component, computed, inject, input, signal } from "@angular/core";
import { bellStrokeIcon, checkStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { type Content, Render } from "@/lib/render";
import { iconButtonVariants } from "./icon-button";
import { fill } from "./input-utils";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
  title: "Notifications",
  /** The name of the bell. */
  none: "Notifications",
  unread: "Notifications, {count} unread",
  isUnread: "Unread",
  filter: "Show",
  all: "All",
  onlyUnread: "Unread",
  markAll: "Mark all as read",
  empty: "No notifications",
  emptyText: "New ones show up here.",
  caughtUp: "You're all caught up",
  caughtUpText: "There is nothing left to read.",
};

export type NotificationEntry = {
  id: string;
  title: Content;
  description?: Content;
  /** When it came in, as people read it: "5 min ago". */
  time?: string;
  /** An Avatar or an icon, 32px. */
  media?: Content;
  unread?: boolean;
  /** Buttons under the text, such as Accept and Decline. */
  actions?: Content;
};

/** The list itself, for a page or a panel of your own. */
@Component({
  selector: "[liteNotificationList]",
  imports: [Icon, Render, ToggleGroup, ToggleGroupItem],
  host: { "data-slot": "notification-list", "[class]": "classes()" },
  template: `
    <div class="flex flex-col gap-3 border-b border-line p-4">
      <div class="flex min-h-8 items-center justify-between gap-2">
        <p class="text-body font-medium text-fg">{{ l().title }}</p>
        @if (onMarkAllRead() && count() > 0) {
          <button
            type="button"
            (click)="onMarkAllRead()?.()"
            class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-caption font-medium text-link transition-colors hover:bg-muted"
          >
            <svg [liteIcon]="checkStrokeIcon" class="size-3.5"></svg>&ngsp;{{ l().markAll }}
          </button>
        }
      </div>
      <div
        liteToggleGroup
        type="single"
        size="sm"
        [aria-label]="l().filter"
        [value]="filter()"
        (valueChange)="$event ? filter.set($any($event)) : null"
        class="flex w-full"
      >
        <button liteToggleGroupItem value="all" class="flex-1">{{ l().all }}</button>
        <button liteToggleGroupItem value="unread" class="flex-1">
          {{ l().onlyUnread }}&ngsp;
          @if (count() > 0) {
            <span class="text-caption text-fg-muted tabular-nums">{{ count() }}</span>
          }
        </button>
      </div>
    </div>
    @if (shown().length === 0) {
      <div class="flex flex-col items-center gap-1 px-6 py-10 text-center">
        <span aria-hidden="true" class="mb-2 flex size-10 items-center justify-center rounded-full bg-muted text-fg-muted">
          @if (items().length > 0) {
            <svg [liteIcon]="checkStrokeIcon" class="size-5"></svg>
          } @else {
            <svg [liteIcon]="bellStrokeIcon" class="size-5"></svg>
          }
        </span>
        <p class="text-small font-medium text-fg">{{ items().length > 0 ? l().caughtUp : l().empty }}</p>
        <p class="text-caption text-fg-muted">{{ items().length > 0 ? l().caughtUpText : l().emptyText }}</p>
      </div>
    } @else {
      <ul class="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
        @for (item of shown(); track item.id) {
          <li class="relative flex gap-3 px-4 py-3 transition-colors has-[[data-notification]:hover]:bg-surface">
            @if (item.media) {
              <span aria-hidden="true" class="shrink-0">
                <ng-container *liteRender="item.media; let text">{{ text }}</ng-container>
              </span>
            }
            <div class="flex min-w-0 flex-1 flex-col items-start gap-2">
              <!-- The whole row is the target; buttons in \`actions\` lie above it. -->
              @if (onSelect()) {
                <button
                  type="button"
                  data-notification=""
                  (click)="onSelect()?.(item.id)"
                  class="flex w-full cursor-pointer flex-col gap-0.5 text-left outline-none after:absolute after:inset-0 focus-visible:after:rounded-sm focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
                >
                  <span class="text-small text-fg">
                    @if (item.unread) {
                      <span class="sr-only">{{ l().isUnread }}:</span>
                    }
                    <span [class]="cn(item.unread && 'font-medium')">
                      <ng-container *liteRender="item.title; let text">{{ text }}</ng-container>
                    </span>
                  </span>
                  @if (item.description) {
                    <span class="line-clamp-2 text-caption text-fg-muted">
                      <ng-container *liteRender="item.description; let text">{{ text }}</ng-container>
                    </span>
                  }
                  @if (item.time) {
                    <span class="text-caption text-fg-muted">{{ item.time }}</span>
                  }
                </button>
              } @else {
                <div class="flex w-full flex-col gap-0.5">
                  <span class="text-small text-fg">
                    @if (item.unread) {
                      <span class="sr-only">{{ l().isUnread }}:</span>
                    }
                    <span [class]="cn(item.unread && 'font-medium')">
                      <ng-container *liteRender="item.title; let text">{{ text }}</ng-container>
                    </span>
                  </span>
                  @if (item.description) {
                    <span class="line-clamp-2 text-caption text-fg-muted">
                      <ng-container *liteRender="item.description; let text">{{ text }}</ng-container>
                    </span>
                  }
                  @if (item.time) {
                    <span class="text-caption text-fg-muted">{{ item.time }}</span>
                  }
                </div>
              }
              @if (item.actions) {
                <div class="relative z-10 flex flex-wrap gap-2">
                  <ng-container *liteRender="item.actions; let text">{{ text }}</ng-container>
                </div>
              }
            </div>
            <span aria-hidden="true" [class]="cn('mt-1.5 size-2 shrink-0 rounded-full', item.unread && 'bg-primary')"></span>
          </li>
        }
      </ul>
    }
    @if (footer()) {
      <div class="flex justify-center border-t border-line p-2">
        <ng-container *liteRender="footer(); let text">{{ text }}</ng-container>
      </div>
    }
  `,
})
export class NotificationList {
  readonly items = input.required<readonly NotificationEntry[]>();
  /** Called when people open one. Mark it as read here. */
  readonly onSelect = input<((id: string) => void) | undefined>();
  readonly onMarkAllRead = input<(() => void) | undefined>();
  /** A link or a button at the bottom, such as "See all". */
  readonly footer = input<Content>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly filter = signal("all");
  protected readonly count = computed(() => this.items().filter((item) => item.unread).length);
  protected readonly shown = computed(() => (this.filter() === "all" ? this.items() : this.items().filter((item) => item.unread)));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex min-h-0 w-full flex-col text-left", this.userClass()));
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly bellStrokeIcon = bellStrokeIcon;
  protected readonly cn = cn;
}

/** A bell with the number of unread messages. It opens the list. */
@Component({
  selector: "[liteNotificationCenter]",
  imports: [Attrs, Icon, NotificationList, PopoverContent, Portal, Render],
  host: {
    "data-slot": "notification-center",
    "[attr.aria-label]": "count() > 0 ? fill(l().unread, { count: count() }) : l().none",
    "[class]": "classes()",
  },
  hostDirectives: [{ directive: Popover, inputs: ["open"], outputs: ["openChange"] }, PopoverTrigger],
  template: `
    <svg [liteIcon]="bellStrokeIcon"></svg>
    @if (count() > 0) {
      @for (key of [count()]; track "" + key) {
        <span
          aria-hidden="true"
          class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 animate-spring-in items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg ring-2 ring-bg"
          >{{ count() > 99 ? "99+" : count() }}</span
        >
      }
    }

    <div
      *litePortal
      litePopoverContent
      [align]="align()"
      [aria-label]="l().title"
      [collisionPadding]="16"
      class="max-h-[min(32rem,var(--radix-popover-content-available-height))] w-96 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0"
    >
      <div
        liteNotificationList
        [labels]="labels()"
        [items]="items()"
        [onSelect]="onSelect()"
        [onMarkAllRead]="onMarkAllRead()"
        [liteAttrs]="this"
        [footer]="footer() ? footerContent : null"
      >
        <ng-template #footerContent>
          <ng-container *liteRender="footer(); let text">{{ text }}</ng-container>
        </ng-template>
      </div>
    </div>
  `,
})
export class NotificationCenter extends InnerAttrs {
  protected readonly popover = inject(Popover);
  /** A link or a button at the bottom, such as "See all". */
  readonly footer = input<Content>();
  /** Called when people open one. Mark it as read here. */
  readonly onSelect = input<((id: string) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  readonly items = input.required<readonly NotificationEntry[]>();
  readonly onMarkAllRead = input<(() => void) | undefined>();
  readonly align = input<"start" | "center" | "end">("end");
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly count = computed(() => this.items().filter((item) => item.unread).length);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(iconButtonVariants({ variant: "ghost" }), "relative", this.userClass()));
  protected readonly fill = fill;
  protected readonly bellStrokeIcon = bellStrokeIcon;
}
