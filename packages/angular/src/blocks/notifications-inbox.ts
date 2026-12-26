import { Component, computed, signal } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { NotificationList } from "@/components/ui/notification-center";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  title: "Inbox",
  back: "Back to the inbox",
  accept: "Accept",
  decline: "Decline",
  accepted: "You joined the project.",
  declined: "You said no. They get a short message.",
  pick: "Choose a message to read it here.",
  items: [
    {
      id: "mention",
      initials: "DK",
      person: "Dina Kusuma",
      title: "Dina mentioned you in Website refresh",
      time: "5 min ago",
      text: "Could you check the new menu on a small phone? The last item may be cut off.",
      action: "Open comment",
      unread: true,
    },
    {
      id: "invite",
      initials: "BS",
      person: "Bima Surya",
      title: "Bima invited you to Spring campaign",
      time: "1 hour ago",
      text: "You would be able to edit tasks and files in this project.",
      invite: true,
      unread: true,
    },
    {
      id: "due",
      initials: "NL",
      person: "Nadia Lestari",
      title: "Nadia finished Test the backup",
      time: "Yesterday",
      text: "The backup came back in four minutes. Nothing was missing.",
      action: "Open task",
      unread: false,
    },
    {
      id: "report",
      initials: "WR",
      person: "Weekly report",
      title: "Your weekly report is ready",
      time: "Monday",
      text: "18 tasks done, 4 new ones, and one that is late.",
      action: "Read report",
      unread: false,
    },
  ],
};

/** Everything that asks for attention, with the open message beside it. Reading one marks it as read. */
@Component({
  selector: "app-notifications-inbox",
  imports: [Avatar, AvatarFallback, Button, NotificationList],
  host: { class: "contents" },
  template: `
    @let item = this.item();
    @let answer = this.answer();
    <div class="w-full @container">
      <h2 class="sr-only">{{ content.title }}</h2>
      <div class="flex min-h-105 overflow-hidden rounded-lg border border-line bg-bg">
        <div
          liteNotificationList
          [labels]="{ title: content.title }"
          [class]="cn( '@min-[34rem]:flex @min-[34rem]:w-70 @min-[34rem]:shrink-0 @min-[34rem]:border-r @min-[34rem]:border-line', reading() &amp;&amp; 'hidden')"
          [items]="content.items.map((one) => ({ id: one.id, title: one.title, time: one.time, unread: unread().includes(one.id), media: { template: media, context: { one } } }))"
          [onSelect]="onNotificationListSelect"
          [onMarkAllRead]="() => unread.set([])"
        ></div>
        <ng-template #media let-one="one">
          <span liteAvatar [size]="32"
            ><span liteAvatarFallback>{{ one.initials }}</span></span
          >
        </ng-template>
        <section
          [attr.aria-label]="item.title"
          [class]="cn('min-w-0 flex-1 flex-col gap-4 p-5 @min-[34rem]:flex', reading() ? 'flex' : 'hidden')"
        >
          <button liteButton size="sm" variant="ghost" class="-ml-2 self-start @min-[34rem]:hidden" (click)="reading.set(false)">
            {{ content.back }}
          </button>
          <div class="flex items-center gap-3">
            <span liteAvatar aria-hidden="true" [size]="40">
              <span liteAvatarFallback>{{ item.initials }}</span>
            </span>
            <div>
              <p class="text-small font-semibold">{{ item.person }}</p>
              <p class="text-caption text-fg-muted">{{ item.time }}</p>
            </div>
          </div>
          <h3 class="text-h6 font-semibold">{{ item.title }}</h3>
          <p class="text-body text-fg-muted">{{ item.text }}</p>
          @if (item.invite) {
            @if (answer) {
              <p role="status" class="text-small font-medium">{{ content[answer] }}</p>
            } @else {
              <div class="flex gap-2">
                <button liteButton (click)="this.answer.set('accepted')">{{ content.accept }}</button>
                <button liteButton variant="secondary" (click)="this.answer.set('declined')">{{ content.decline }}</button>
              </div>
            }
          } @else {
            <button liteButton variant="secondary" class="self-start">{{ item.action }}</button>
          }
        </section>
      </div>
    </div>
  `,
})
export class NotificationsInbox {
  protected readonly open = signal(content.items[0].id);
  // On narrow screens only one side shows: the list, or the open message.
  protected readonly reading = signal(false);
  protected readonly unread = signal(content.items.filter((item) => item.unread).map((item) => item.id));
  protected readonly answer = signal<"accepted" | "declined" | null>(null);
  protected readonly item = computed(() => content.items.find((one) => one.id === this.open()) ?? content.items[0]);
  protected readonly onNotificationListSelect = (id: string) => {
    this.open.set(id);
    this.reading.set(true);
    this.unread.set(this.unread().filter((one) => one !== id));
  };
  protected readonly content = content;
  protected readonly cn = cn;
}
