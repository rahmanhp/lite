import { Component } from "@angular/core";
import { Message } from "@/components/ui/message";
import { MessageActions } from "@/components/ui/message-actions";

@Component({
  selector: "app-example",
  imports: [Message, MessageActions],
  template: `
    <div liteMessage from="user">What should I do first?</div>
    <div liteMessage [status]="isWriting ? 'writing' : 'done'" [actions]="actions">{{ reply }}</div>
    <ng-template #actions><div liteMessageActions [text]="reply"></div></ng-template>
  `,
})
export class Example {}
