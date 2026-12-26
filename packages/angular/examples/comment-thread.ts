import { Component } from "@angular/core";
import { CommentThread } from "@/components/ui/comment-thread";

@Component({
  selector: "app-example",
  imports: [CommentThread],
  template: `
    <section
      liteCommentThread
      [(resolved)]="resolved"
      resolvable
      [comments]="comments"
      [me]="me"
      [people]="team"
      [onReply]="(text, mentioned) => send(text, mentioned)"
    ></section>
  `,
})
export class Example {}
