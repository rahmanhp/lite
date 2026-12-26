import { booleanAttribute, Component, computed, input, signal, type TemplateRef, viewChild } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { NotificationCenter, type NotificationEntry, NotificationList } from "@/components/ui/notification-center";
import { navigationDemo as c } from "@/content/navigation-demo";
import type { Content } from "@/lib/render";

const n = c.notifications;

@Component({
  selector: "app-notification-center-demo",
  imports: [Avatar, AvatarFallback, Button, NotificationCenter, NotificationList],
  host: { class: "contents" },
  template: `
    <ng-template #face let-initials="initials"
      ><span liteAvatar
        ><span liteAvatarFallback>{{ initials }}</span></span
      ></ng-template
    >
    <ng-template #choices let-id="id">
      <button liteButton size="sm" (click)="answer(id)">{{ n.accept }}</button>
      <button liteButton size="sm" variant="secondary" (click)="answer(id)">{{ n.decline }}</button>
    </ng-template>
    @if (list() || empty()) {
      <div class="w-full max-w-96 overflow-hidden rounded-lg border border-line bg-bg">
        <div
          liteNotificationList
          [items]="props().items"
          [onSelect]="props().onSelect"
          [onMarkAllRead]="props().onMarkAllRead"
          [footer]="!empty() ? footerContent : null"
        >
          <ng-template #footerContent>
            <button liteButton variant="ghost" size="sm">{{ n.seeAll }}</button>
          </ng-template>
        </div>
      </div>
    } @else {
      <div class="flex h-14 w-full max-w-120 items-center justify-end gap-2 rounded-lg border border-line bg-bg px-3">
        <button
          liteNotificationCenter
          [items]="props().items"
          [onSelect]="props().onSelect"
          [onMarkAllRead]="props().onMarkAllRead"
          [footer]="!empty() ? footerContent2 : null"
        >
          <ng-template #footerContent2>
            <button liteButton variant="ghost" size="sm">{{ n.seeAll }}</button>
          </ng-template>
        </button>
        <span liteAvatar aria-hidden="true">
          <span liteAvatarFallback>AP</span>
        </span>
      </div>
    }
  `,
})
export class NotificationCenterDemo {
  readonly list = input(false, { transform: booleanAttribute });
  readonly empty = input(false, { transform: booleanAttribute });
  private readonly face = viewChild.required<TemplateRef<unknown>>("face");
  private readonly choices = viewChild.required<TemplateRef<unknown>>("choices");
  protected readonly unread = signal<string[]>(n.items.filter((item) => item.unread).map((item) => item.id));
  protected readonly invite = signal(true);
  protected answer(id: string) {
    this.invite.set(false);
    this.unread.set(this.unread().filter((one) => one !== id));
  }
  protected readonly items = computed<NotificationEntry[]>(() =>
    n.items.map((item) => ({
      id: item.id,
      title: item.title,
      description: "description" in item ? item.description : undefined,
      time: item.time,
      unread: this.unread().includes(item.id),
      media: { template: this.face(), context: { initials: item.initials } },
      actions: "invite" in item && this.invite() ? { template: this.choices(), context: { id: item.id } } : undefined,
    })),
  );
  protected readonly props = computed(() => ({
    items: this.empty() ? [] : this.items(),
    onSelect: (id: string) => this.unread.set(this.unread().filter((one) => one !== id)),
    onMarkAllRead: () => this.unread.set([]),
  }));
  protected readonly n = n;
}
