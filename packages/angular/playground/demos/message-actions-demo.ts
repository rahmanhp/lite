import { booleanAttribute, Component, input, linkedSignal } from "@angular/core";
import { MessageActions, type MessageRating } from "@/components/ui/message-actions";
import { chatDemo as c } from "@/content/chat-demo";

/**
 * Working demos of the AI chat components, for the docs pages and the component preview. They play both sides: a sent
 * message gets a written answer from `chatDemo`, with no network.
 */
@Component({
  selector: "app-message-actions-demo",
  imports: [MessageActions],
  host: { class: "contents" },
  template: `
    <div
      liteMessageActions
      rateable
      [(rating)]="ratingNow"
      [text]="c.reply"
      [onRetry]="retry() ? () => ratingNow.set(null) : undefined"
    ></div>
  `,
})
export class MessageActionsDemo {
  readonly rating = input<MessageRating>(null);
  readonly retry = input(true, { transform: booleanAttribute });
  protected readonly ratingNow = linkedSignal(() => this.rating());
  protected readonly c = c;
}
