import { Component } from "@angular/core";
import { MessageActions } from "@/components/ui/message-actions";

@Component({
  selector: "app-example",
  imports: [MessageActions],
  template: ` <div liteMessageActions rateable [(rating)]="rating" [text]="reply.text" [onRetry]="retry"></div> `,
})
export class Example {}
