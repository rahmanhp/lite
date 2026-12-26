import { booleanAttribute, Component, computed, DestroyRef, inject, input, linkedSignal, signal } from "@angular/core";
import { ContextMeter } from "@/components/ui/context-meter";
import { Conversation } from "@/components/ui/conversation";
import { AssistantMark, Message } from "@/components/ui/message";
import { PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { chatDemo as c } from "@/content/chat-demo";
import { type Turn } from "./shared";

/** A whole chat: type a message and a reply is written word by word. `empty` starts with the welcome. */
@Component({
  selector: "app-conversation-demo",
  imports: [AssistantMark, ContextMeter, Conversation, Message, PromptInput, Suggestion, Suggestions, TypingIndicator],
  host: { class: "contents" },
  template: `
    <div class="flex h-105 w-full max-w-160 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left">
      <div liteConversation class="h-auto flex-1" [labels]="{ conversation: c.conversation.height }" [empty]="emptyContent">
        <ng-template #emptyContent>
          <div class="flex flex-col items-center gap-3">
            <span liteAssistantMark class="size-11"></span>
            <p class="text-h5 text-fg">{{ c.conversation.welcome }}</p>
          </div>
          <ul liteSuggestions layout="list" [aria-label]="c.suggestionsLabel">
            @for (text of c.suggestions; track text) {
              <li liteSuggestion (selected)="send($event)">{{ text }}</li>
            }
          </ul>
        </ng-template>
        @for (turn of turns(); track turn.id) {
          @if (turn.status === "waiting") {
            <div liteTypingIndicator [label]="c.thinking"></div>
          } @else {
            <div liteMessage [from]="turn.from" [status]="turn.status ?? 'done'">{{ turn.text }}</div>
          }
        }
      </div>
      <form
        litePromptInput
        [(value)]="value"
        [status]="writing() ? 'writing' : 'ready'"
        (send)="send(value().trim())"
        (stop)="stop()"
        class="gap-0 px-3 pb-3"
        [toolbar]="toolbarContent"
      >
        <ng-template #toolbarContent>
          <div liteContextMeter [used]="64_000" [total]="200_000" class="px-2"></div>
        </ng-template>
      </form>
    </div>
  `,
})
export class ConversationDemo {
  readonly empty = input(false, { transform: booleanAttribute });
  protected readonly turns = linkedSignal<Turn[]>(() =>
    this.empty() ? [] : c.conversation.messages.map((message, id) => ({ id, ...message })),
  );
  protected readonly value = signal("");
  private replies = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected readonly last = computed(() => this.turns()[this.turns().length - 1]);
  protected readonly writing = computed(() => this.last()?.status !== undefined);
  protected readonly send = (text: string) => {
    const words = c.conversation.replies[this.replies % c.conversation.replies.length].split(" ");
    this.replies += 1;
    const id = this.turns().length;
    this.turns.set([...this.turns(), { id, from: "user", text }, { id: id + 1, from: "assistant", text: "", status: "waiting" }]);
    this.value.set("");
    const write = (count: number) => {
      const status = count < words.length ? ("writing" as const) : undefined;
      this.turns.set(this.turns().map((turn) => (turn.id === id + 1 ? { ...turn, text: words.slice(0, count).join(" "), status } : turn)));
      if (status) this.timer = setTimeout(() => write(count + 1), 70);
    };
    this.timer = setTimeout(() => write(1), 1200);
  };
  protected readonly stop = () => {
    clearTimeout(this.timer);
    this.turns.set(
      this.turns()
        .filter((turn) => turn.text !== "")
        .map((turn) => ({ ...turn, status: undefined })),
    );
  };
  protected readonly c = c;
  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }
}
