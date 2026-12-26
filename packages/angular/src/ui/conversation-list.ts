import { Component, computed, input, model } from "@angular/core";
import { dotsThreeHorizontalStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { hostElement, uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";

const LABELS = {
  conversations: "Conversations",
  new: "New chat",
  today: "Today",
  yesterday: "Yesterday",
  week: "Last 7 days",
  menu: (title: string) => `Options for ${title}`,
  emptyTitle: "No conversations yet",
  emptyText: "Your chats show up here.",
};

export type ConversationItem = {
  id: string;
  title: string;
  /** When it was last used. */
  date: Date | string | number;
};

/** Newest first, under Today, Yesterday, Last 7 days, then one group per month. */
function group(items: ConversationItem[], now: Date, locale: string, l: typeof LABELS) {
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const groups = new Map<string, ConversationItem[]>();
  const sorted = [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  for (const item of sorted) {
    const date = new Date(item.date);
    const age = day(now) - day(date);
    const name = age <= 0 ? l.today : age === 1 ? l.yesterday : age <= 7 ? l.week : month.format(date);
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return [...groups];
}

/**
 * Figma `Web / Conversation List`: earlier conversations by date, with New chat on top. 260px on `surface`, 32px rows;
 * the open one is `muted`. Arrow keys move between rows; the menu of a row shows on hover, on focus and when it is open.
 */
@Component({
  selector: "[liteConversationList]",
  imports: [DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, Icon, IconButton, Portal, Render],
  host: {
    "data-slot": "conversation-list",
    "[attr.aria-label]": "ariaLabel() ?? l().conversations",
    "(keydown)": "onKeyDown($event)",
    "[class]": "classes()",
  },
  template: `
    @let menu = this.menu();
    @if (onNew()) {
      <button
        type="button"
        (click)="onNew()?.()"
        class="flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-md border border-line bg-bg px-2.5 text-small text-fg transition-colors hover:bg-muted"
      >
        <svg [liteIcon]="plusStrokeIcon" class="size-4 shrink-0"></svg>&ngsp;{{ l().new }}
      </button>
    }
    @if (items().length === 0) {
      <div class="flex flex-col items-center gap-1 px-4 py-10 text-center">
        <p class="text-small font-medium text-fg">{{ l().emptyTitle }}</p>
        <p class="text-caption text-fg-muted">{{ l().emptyText }}</p>
      </div>
    } @else {
      @for (item of group(items(), now() ?? value2(), locale(), l()); track item[0]; let i = $index) {
        @let name = item[0]; @let list = item[1];
        <div class="flex flex-col gap-0.5">
          <p [attr.id]="id + '-' + i" class="px-2.5 py-1.5 text-caption font-medium text-fg-muted">{{ name }}</p>
          <ul role="list" [attr.aria-labelledby]="id + '-' + i" class="flex flex-col gap-0.5">
            @for (item of list; track $index) {
              <li
                [class]="
                  cn(
                    'group/row relative flex items-center rounded-md transition-colors',
                    item.id === value() ? 'bg-muted' : 'hover:bg-muted'
                  )
                "
              >
                <button
                  type="button"
                  data-slot="conversation-row"
                  [attr.aria-current]="item.id === value() || undefined"
                  (click)="value.set(item.id)"
                  [class]="
                    cn(
                      'h-8 min-w-0 flex-1 cursor-pointer rounded-md px-2.5 text-left text-small text-fg',
                      item.id === value() && 'font-medium',
                      menu && 'pr-9'
                    )
                  "
                >
                  <span class="block truncate">{{ item.title }}</span>
                </button>
                @if (menu) {
                  <ng-container liteDropdownMenu>
                    <button
                      liteDropdownMenuTrigger
                      liteIconButton
                      size="sm"
                      [aria-label]="l().menu(item.title)"
                      [class]="
                        cn(
                          'absolute right-1 size-6 rounded-sm text-fg-muted hover:text-fg pointer-coarse:opacity-100',
                          !(item.id === value()) &&
                            'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100'
                        )
                      "
                    >
                      <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
                    </button>
                    <div *litePortal liteDropdownMenuContent align="end">
                      <ng-container *liteRender="menu(item); let text">{{ text }}</ng-container>
                    </div>
                  </ng-container>
                }
              </li>
            }
          </ul>
        </div>
      }
    }
  `,
})
export class ConversationList {
  readonly items = input.required<ConversationItem[]>();
  /** Id of the open conversation. */
  readonly value = model<string>();
  /** Shows New chat when set. */
  readonly onNew = input<(() => void) | undefined>();
  /** Rows of the menu of a conversation (DropdownMenuItem): rename, share, delete. */
  readonly menu = input<((item: ConversationItem) => Content) | undefined>();
  /** The day that counts as today. */
  readonly now = input<Date>();
  /** Language of the month names, such as "en-US". */
  readonly locale = input("en-US");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  private readonly root = hostElement<HTMLElement>();
  protected onKeyDown(event: KeyboardEvent) {
    const rows = [...(this.root?.querySelectorAll<HTMLElement>("[data-slot=conversation-row]") ?? [])];
    const at = rows.indexOf(event.target as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key];
    if (at < 0 || to === undefined) return;
    event.preventDefault();
    rows[to]?.focus();
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-65 max-w-full flex-col gap-2 bg-surface p-2", this.userClass()));
  protected value2() {
    return new Date();
  }
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly group = group;
  protected readonly cn = cn;
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
}
