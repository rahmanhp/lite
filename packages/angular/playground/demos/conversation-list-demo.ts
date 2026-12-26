import { booleanAttribute, Component, input, linkedSignal, signal } from "@angular/core";
import { ConversationList } from "@/components/ui/conversation-list";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { chatDemo as c } from "@/content/chat-demo";

@Component({
  selector: "app-conversation-list-demo",
  imports: [ConversationList, DropdownMenuItem, DropdownMenuSeparator],
  host: { class: "contents" },
  template: `
    <nav
      liteConversationList
      [(value)]="open"
      [items]="items()"
      [onNew]="() => open.set('')"
      [now]="now"
      class="rounded-xl border border-line text-left"
      [menu]="(item) => ({ template: menuContent, context: { item } })"
    >
      <ng-template #menuContent let-item="item">
        <div liteDropdownMenuItem>{{ c.list.menu.rename }}</div>
        <div liteDropdownMenuItem>{{ c.list.menu.share }}</div>
        <div liteDropdownMenuSeparator></div>
        <div liteDropdownMenuItem tone="danger" (select)="items.set(items().filter((other) => other.id !== item.id))">
          {{ c.list.menu.delete }}
        </div>
      </ng-template>
    </nav>
  `,
})
export class ConversationListDemo {
  readonly empty = input(false, { transform: booleanAttribute });
  protected readonly items = linkedSignal(() => (this.empty() ? [] : [...c.list.items]));
  protected readonly open = signal<string>(c.list.items[0].id);
  protected readonly now = new Date(c.list.now);
  protected readonly c = c;
}
