import { Component } from "@angular/core";
import { ConversationList } from "@/components/ui/conversation-list";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

@Component({
  selector: "app-example",
  imports: [ConversationList, DropdownMenuItem],
  template: `
    <nav
      liteConversationList
      [items]="conversations"
      [value]="openId"
      (valueChange)="open($event)"
      [onNew]="startNew"
      [menu]="(item) => ({ template: menu, context: { item } })"
    ></nav>
    <ng-template #menu let-item="item"><div liteDropdownMenuItem (select)="rename(item.id)">Rename</div></ng-template>
  `,
})
export class Example {}
