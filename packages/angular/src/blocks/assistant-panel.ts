import { afterRenderEffect, Component, ElementRef, signal, viewChild } from "@angular/core";
import { cancelStrokeIcon, sparkleStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Conversation } from "@/components/ui/conversation";
import { IconButton } from "@/components/ui/icon-button";
import { Message } from "@/components/ui/message";
import { PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";

/** Example content: replace it with your own. */
const content = {
  title: "Q3 report",
  text: [
    "Revenue grew 12% compared with the second quarter, mostly from teams that moved to the yearly plan.",
    "Support answered faster: the first reply now takes 2 hours, down from 5. The number of questions stayed the same.",
    "Next quarter we focus on the first week after sign-up, where one in three new teams still stops.",
  ],
  open: "Ask about this page",
  panel: "Assistant",
  close: "Close assistant",
  welcome: "Ask about this page",
  suggestionsLabel: "Suggestions",
  suggestions: ["Summarize it", "What needs attention?"],
  thinking: "Reading the page",
  reply: "Revenue is up 12% and support answers faster. The weak spot is the first week: one in three new teams stops there.",
} as const;

/** An assistant beside the page it talks about. It opens on demand and covers the page on narrow screens. */
@Component({
  selector: "app-assistant-panel",
  imports: [Button, Conversation, Icon, IconButton, Message, PromptInput, Suggestion, Suggestions, TypingIndicator],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <div class="relative flex h-120 overflow-hidden rounded-lg border border-line bg-bg">
        <article class="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4 @sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
            <button liteButton #openerRef size="sm" variant="secondary" [aria-expanded]="open()" (click)="open.set(!open())">
              <svg [liteIcon]="sparkleStrokeIcon"></svg>{{ content.open }}
            </button>
          </div>
          @for (text of content.text; track text) {
            <p class="text-small text-fg-muted">{{ text }}</p>
          }
        </article>
        @if (open()) {
          <aside
            [attr.aria-label]="content.panel"
            class="absolute inset-0 flex flex-col bg-bg @sm:static @sm:w-75 @sm:shrink-0 @sm:border-l @sm:border-line"
          >
            <div class="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-line pr-2 pl-4">
              <h3 class="text-small font-semibold">{{ content.panel }}</h3>
              <button liteIconButton size="sm" [aria-label]="content.close" (click)="onIconButtonClick()">
                <svg [liteIcon]="cancelStrokeIcon"></svg>
              </button>
            </div>
            <div liteConversation class="flex-1" [empty]="emptyContent">
              <ng-template #emptyContent>
                <p class="text-small font-medium">{{ content.welcome }}</p>
                <ul liteSuggestions [aria-label]="content.suggestionsLabel" class="justify-center">
                  @for (text of content.suggestions; track text) {
                    <li liteSuggestion (selected)="send($event)">{{ text }}</li>
                  }
                </ul>
              </ng-template>
              @for (turn of turns(); track $index; let i = $index) {
                <div liteMessage [from]="turn.from">{{ turn.text }}</div>
              }
              @if (thinking()) {
                <div liteMessage status="writing">
                  <div liteTypingIndicator [label]="content.thinking"></div>
                </div>
              }
            </div>
            <div class="shrink-0 p-3 pt-0">
              <form
                litePromptInput
                [(value)]="draft"
                [status]="thinking() ? 'writing' : 'ready'"
                (send)="send(draft().trim())"
                (stop)="thinking.set(false)"
              ></form>
            </div>
          </aside>
        }
      </div>
    </div>
  `,
})
export class AssistantPanel {
  protected readonly open = signal(true);
  protected readonly draft = signal("");
  protected readonly turns = signal<{ from: "user" | "assistant"; text: string }[]>([]);
  protected readonly thinking = signal(false);
  private readonly openerRef = viewChild<unknown, ElementRef<HTMLButtonElement>>("openerRef", { read: ElementRef });
  protected readonly opener = elementOf(this.openerRef);
  protected readonly send = (text: string) => {
    if (this.thinking()) return;
    this.turns.set([...this.turns(), { from: "user", text }]);
    this.thinking.set(true);
    this.draft.set("");
  };
  protected onIconButtonClick() {
    this.open.set(false);
    this.opener()?.focus();
  }
  protected readonly content = content;
  protected readonly sparkleStrokeIcon = sparkleStrokeIcon;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  constructor() {
    // The example answers after a moment. Call your model here instead.
    afterRenderEffect((onCleanup) => {
      if (!this.thinking()) return;
      const timer = setTimeout(() => {
        this.turns.set([...this.turns(), { from: "assistant", text: content.reply }]);
        this.thinking.set(false);
      }, 1200);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
