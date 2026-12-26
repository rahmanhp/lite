import { Component, signal } from "@angular/core";
import { chatCircleTextStrokeIcon } from "@liteds/icons-angular";
import { Link } from "@/components/ui/link";
import { type PromptFile, PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Good morning, Ana",
  lead: "Ask a question, or pick up where you left off.",
  suggestionsLabel: "Quick actions",
  suggestions: [
    { label: "Summarize a file", prompt: "Summarize this file in five points: " },
    { label: "Draft an email", prompt: "Draft a short email to " },
    { label: "Plan my week", prompt: "Plan my week around these goals: " },
    { label: "Explain a number", prompt: "Explain why this number changed: " },
  ],
  sent: (text: string) => `Sent: “${text}”`,
  recent: "Recent",
  all: "See all",
  chats: [
    { title: "Launch week plan", text: "Post one picture and one line on Monday.", time: "9:12" },
    { title: "Names for the new plan", text: "Team is the clearest of the three.", time: "Yesterday" },
    { title: "Survey questions", text: "Ask one thing: what made you decide today?", time: "Sunday" },
  ],
} as const;

/** Where a chat starts: the field first, quick actions that fill it, and the last conversations. */
@Component({
  selector: "app-assistant-home",
  imports: [Icon, Link, PromptInput, Suggestion, Suggestions],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-160 @container">
      <div class="flex flex-col gap-1 text-center">
        <h2 class="text-h3 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <form
        litePromptInput
        attachable
        [(files)]="files"
        class="mt-6"
        [value]="draft()"
        (valueChange)="onPromptInputUpdateModelValue($event)"
        [message]="sent()"
        (send)="onPromptInputSend()"
      ></form>
      <ul liteSuggestions [aria-label]="content.suggestionsLabel" class="mt-3 justify-center">
        @for (suggestion of content.suggestions; track suggestion.label) {
          <li liteSuggestion [value]="suggestion.prompt" class="bg-bg" (selected)="onSuggestionSelect($event)">{{ suggestion.label }}</li>
        }
      </ul>
      <section aria-labelledby="assistant-home-recent" class="mt-10">
        <div class="flex items-center justify-between gap-3">
          <h3 id="assistant-home-recent" class="text-small font-semibold">{{ content.recent }}</h3>
          <a liteLink href="#" class="text-small">{{ content.all }}</a>
        </div>
        <ul class="mt-3 grid gap-3 @min-[36rem]:grid-cols-3">
          @for (chat of content.chats; track chat.title) {
            <li>
              <a href="#" class="flex h-full flex-col gap-2 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
                <span class="flex items-center justify-between gap-2 text-caption text-fg-muted">
                  <svg [liteIcon]="chatCircleTextStrokeIcon" class="size-4"></svg>&ngsp;{{ chat.time }}</span
                >
                <span class="text-small font-medium">{{ chat.title }}</span>
                <span class="text-caption text-fg-muted">{{ chat.text }}</span>
              </a>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class AssistantHome {
  protected readonly draft = signal("");
  protected readonly files = signal<PromptFile[]>([]);
  protected readonly sent = signal("");
  protected onPromptInputUpdateModelValue(text: string) {
    this.draft.set(text);
    this.sent.set("");
  }
  protected onPromptInputSend() {
    this.sent.set(
      content.sent(
        this.draft().trim() ||
          this.files()
            .map((file) => file.name)
            .join(", "),
      ),
    );
    this.draft.set("");
    this.files.set([]);
  }
  protected onSuggestionSelect(prompt: string) {
    this.draft.set(prompt);
    this.sent.set("");
  }
  protected readonly content = content;
  protected readonly chatCircleTextStrokeIcon = chatCircleTextStrokeIcon;
}
