import { afterRenderEffect, Component, computed, signal } from "@angular/core";
import { menuStrokeIcon } from "@liteds/icons-angular";
import { Conversation } from "@/components/ui/conversation";
import { ConversationList } from "@/components/ui/conversation-list";
import { IconButton } from "@/components/ui/icon-button";
import { AssistantMark, Message } from "@/components/ui/message";
import { MessageActions } from "@/components/ui/message-actions";
import { ModelPicker } from "@/components/ui/model-picker";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import { PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { Icon } from "@/lib/icon";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

type Turn = { from: "user" | "assistant"; text: string };

/** Example content: replace it with your own. */
const content = {
  chats: "Conversations",
  open: "Open conversations",
  untitled: "New chat",
  delete: "Delete",
  models: [
    { id: "fast", name: "Fast", description: "Quick answers for daily work" },
    { id: "deep", name: "Deep", description: "Takes longer, thinks further" },
  ],
  welcome: "What are we working on?",
  suggestionsLabel: "Suggestions",
  suggestions: ["Plan a launch week", "Rewrite a paragraph", "Compare two options"],
  thinking: "Thinking",
  reply:
    "Start with the one thing people should remember, then plan each day around it: a teaser, the launch, a closer look, a customer story and a thank-you.",
  now: new Date(2026, 11, 24, 12),
  conversations: [
    { id: "launch", title: "Launch week plan", date: new Date(2026, 11, 24, 9) },
    { id: "names", title: "Names for the new plan", date: new Date(2026, 11, 23, 15) },
    { id: "survey", title: "Survey questions", date: new Date(2026, 11, 20, 11) },
  ],
  turns: {
    launch: [
      { from: "user", text: "We launch on Tuesday. What should I post on Monday?" },
      {
        from: "assistant",
        text: "Post one picture and one line that says what changes for people. Keep the name and the price for Tuesday, so the launch still has news.",
      },
    ],
    names: [
      { from: "user", text: "Give me three names for our team plan." },
      { from: "assistant", text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more." },
    ],
    survey: [
      { from: "user", text: "What should I ask after someone cancels?" },
      {
        from: "assistant",
        text: "Ask one thing: what made you decide today? Leave the field open, and offer four short answers under it.",
      },
    ],
  } as Record<string, Turn[]>,
};

const words = content.reply.split(" ");

const total = words.length;

/** A whole chat app: earlier conversations, the open one, and the field to write in. The list is a drawer on narrow screens. */
@Component({
  selector: "app-chat-app",
  imports: [
    DropdownMenuItem,
    AssistantMark,
    Conversation,
    ConversationList,
    Icon,
    IconButton,
    Message,
    MessageActions,
    ModelPicker,
    NavDrawer,
    NavDrawerTrigger,
    PromptInput,
    Suggestion,
    Suggestions,
    TypingIndicator,
  ],
  host: { class: "contents" },
  template: `
    <ng-template #menuContent let-item="item">
      <div liteDropdownMenuItem tone="danger" (select)="remove(item.id)">{{ content.delete }}</div>
    </ng-template>
    @let reply = this.reply();
    <div class="w-full @container">
      <div class="flex h-140 overflow-hidden rounded-lg border border-line bg-bg">
        <div class="hidden w-55 shrink-0 border-r border-line @sm:block">
          <nav
            liteConversationList
            [items]="chats()"
            [now]="content.now"
            [value]="open()"
            (valueChange)="show($event ?? '')"
            [onNew]="() => show('')"
            [menu]="(item) => ({ template: menuContent, context: { item } })"
            class="h-full w-full overflow-y-auto"
          ></nav>
        </div>
        <div class="flex min-w-0 flex-1 flex-col">
          <header class="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4">
            <lite-nav-drawer [(open)]="drawer" [title]="content.chats" [closeWhenWide]="false" [trigger]="triggerContent">
              <ng-template #triggerContent>
                <button liteNavDrawerTrigger liteIconButton size="sm" [aria-label]="content.open" class="-ml-2 @sm:hidden">
                  <svg [liteIcon]="menuStrokeIcon"></svg>
                </button>
              </ng-template>
              <nav
                liteConversationList
                [items]="chats()"
                [now]="content.now"
                [value]="open()"
                (valueChange)="show($event ?? '')"
                [onNew]="() => show('')"
                [menu]="(item) => ({ template: menuContent, context: { item } })"
                class="h-full w-full overflow-y-auto"
              ></nav>
            </lite-nav-drawer>
            <h2 class="truncate text-small font-semibold">{{ chats().find((item) => item.id === open())?.title ?? content.untitled }}</h2>
          </header>
          @for (key of [open()]; track "" + key) {
            <div liteConversation class="flex-1" [empty]="emptyContent">
              <ng-template #emptyContent>
                <span liteAssistantMark class="size-11"></span>
                <p class="text-h5 font-semibold">{{ content.welcome }}</p>
                <ul liteSuggestions [aria-label]="content.suggestionsLabel" class="justify-center">
                  @for (text of content.suggestions; track text) {
                    <li liteSuggestion (selected)="send($event)">{{ text }}</li>
                  }
                </ul>
              </ng-template>
              @for (turn of current(); track $index; let i = $index) {
                <div liteMessage [from]="turn.from" [actions]="actionsContent">
                  <ng-template #actionsContent>
                    @if (turn.from === "assistant") {
                      <div liteMessageActions [text]="turn.text"></div>
                    }</ng-template
                  >{{ turn.text }}
                </div>
              }
              @if (reply && reply.chat === open()) {
                <div liteMessage status="writing">
                  @if (reply.words === 0) {
                    <div liteTypingIndicator [label]="content.thinking"></div>
                  } @else {
                    {{ words.slice(0, reply.words).join(" ") }}
                  }
                </div>
              }
            </div>
          }
          <div class="shrink-0 px-4 pb-4">
            <form
              litePromptInput
              [(value)]="draft"
              [status]="reply ? 'writing' : 'ready'"
              (send)="send(draft().trim())"
              (stop)="stop()"
              class="mx-auto max-w-160"
              [toolbar]="toolbarContent"
            >
              <ng-template #toolbarContent>
                <button liteModelPicker [(value)]="model" [models]="content.models"></button>
              </ng-template>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ChatApp {
  protected readonly chats = signal(content.conversations);
  protected readonly turns = signal(content.turns);
  protected readonly open = signal("launch");
  protected readonly drawer = signal(false);
  protected readonly draft = signal("");
  protected readonly model = signal(content.models[0].id);
  // The reply being written: how many words are on screen. The example plays it; stream your model here instead.
  protected readonly reply = signal<{ chat: string; words: number } | null>(null);
  private count = 0;
  protected readonly stop = () => {
    const reply = this.reply();
    if (!reply) return;
    if (reply.words > 0) {
      const text = words.slice(0, reply.words).join(" ");
      this.turns.set({ ...this.turns(), [reply.chat]: [...(this.turns()[reply.chat] ?? []), { from: "assistant", text }] });
    }
    this.reply.set(null);
  };
  protected show(id: string) {
    this.stop();
    this.open.set(id);
    this.drawer.set(false);
  }
  protected readonly send = (text: string) => {
    if (this.reply()) return;
    let chat = this.open();
    if (!this.chats().some((item) => item.id === chat)) {
      this.count += 1;
      chat = `new-${this.count}`;
      this.chats.set([{ id: chat, title: text, date: content.now }, ...this.chats()]);
      this.open.set(chat);
    }
    this.turns.set({ ...this.turns(), [chat]: [...(this.turns()[chat] ?? []), { from: "user", text }] });
    this.reply.set({ chat, words: 0 });
    this.draft.set("");
  };
  protected readonly current = computed(() => this.turns()[this.open()] ?? []);
  protected remove(id: string) {
    this.chats.set(this.chats().filter((other) => other.id !== id));
    if (id === this.open()) this.show("");
  }
  protected readonly content = content;
  protected readonly menuStrokeIcon = menuStrokeIcon;
  protected readonly words = words;
  constructor() {
    afterRenderEffect((onCleanup) => {
      const now = this.reply();
      if (!now) return;
      const timer = setTimeout(
        () => {
          if (now.words < total) {
            this.reply.set({ ...now, words: now.words + 1 });
            return;
          }
          this.turns.set({ ...this.turns(), [now.chat]: [...(this.turns()[now.chat] ?? []), { from: "assistant", text: content.reply }] });
          this.reply.set(null);
        },
        now.words === 0 ? 900 : 45,
      );
      onCleanup(() => clearTimeout(timer));
    });
  }
}
