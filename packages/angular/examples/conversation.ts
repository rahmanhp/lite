import { Component } from "@angular/core";
import { Message } from "@/components/ui/message";
import { Conversation } from "@/components/ui/conversation";

@Component({
  selector: "app-example",
  imports: [Conversation, Message],
  template: `
    @for (id of [chat.id]; track id) {
      <div liteConversation [onReachStart]="loadOlder" [empty]="empty">
        @for (message of messages; track message.id) {
          <div liteMessage [from]="message.from">{{ message.text }}</div>
        }
      </div>
    }
    <ng-template #empty>What can I help you with?</ng-template>
  `,
})
export class Example {}
