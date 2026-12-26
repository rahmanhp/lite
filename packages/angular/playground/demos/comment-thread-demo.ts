import { booleanAttribute, Component, input, linkedSignal, signal } from "@angular/core";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { type Reaction } from "@/components/ui/reaction-bar";
import { dataDemo as c } from "@/content/data-demo";
import { ME } from "./shared";

@Component({
  selector: "app-comment-thread-demo",
  imports: [CommentThread],
  host: { class: "contents" },
  template: `
    <section
      liteCommentThread
      resolvable
      [(resolved)]="resolved"
      class="max-w-120"
      [quote]="c.comments.quote"
      [comments]="settled() ? comments().slice(0, 2) : comments()"
      [me]="ME"
      [people]="[...c.people]"
      [onReply]="(event) => comments.set([...comments(), { id: 'mine-' + comments().length, author: ME, text: event, time: c.comments.now, mine: true }])"
      [onEdit]="onCommentThreadEdit"
      [onDelete]="(event) => comments.set(comments().filter((item) => item.id !== event))"
      [onReact]="onCommentThreadReact"
    ></section>
  `,
})
export class CommentThreadDemo {
  readonly settled = input(false, { transform: booleanAttribute });
  protected readonly comments = signal<ThreadComment[]>(
    c.comments.list.map((item) => ({
      ...item,
      reactions: "reactions" in item ? item.reactions.map((one) => ({ ...one, people: [...one.people] })) : undefined,
    })),
  );
  protected readonly resolved = linkedSignal(() => this.settled());
  protected change(id: string, next: Partial<ThreadComment>) {
    this.comments.set(this.comments().map((item) => (item.id === id ? { ...item, ...next } : item)));
  }
  protected readonly onCommentThreadEdit = (id: string, text: string) => {
    this.change(id, { text, edited: true });
  };
  protected readonly onCommentThreadReact = (id: string, reactions: Reaction[]) => {
    this.change(id, { reactions });
  };
  protected readonly c = c;
  protected readonly ME = ME;
}
