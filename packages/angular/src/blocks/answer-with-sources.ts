import { Component, signal } from "@angular/core";
import { Card } from "@/components/ui/card";
import { Message } from "@/components/ui/message";
import { MessageActions, type MessageRating } from "@/components/ui/message-actions";
import { Reasoning } from "@/components/ui/reasoning";
import { type Source, SourceMark, Sources } from "@/components/ui/sources";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";

/** Example content: replace it with your own. */
const content = {
  question: "How many vacation days can I move to next year?",
  steps: ["Looked for the leave policy of 2026.", "Checked if the rule is different for your office."],
  seconds: 6,
  answer: [
    { text: "You can move up to 5 unused days to next year.", source: 0 },
    { text: "Use them before 31 March, or they expire.", source: 0 },
    { text: "In the Jakarta office your manager has to agree by 15 December.", source: 1 },
  ],
  sources: [
    { title: "Leave policy 2026", address: "Handbook, page 12" },
    { title: "Jakarta office guide", address: "Handbook, page 4" },
    { title: "Leave calendar", address: "People team" },
  ] as Source[],
  more: "Ask next",
  suggestions: ["How many days do I have left?", "Who approves my leave?"],
  asked: (text: string) => `Asked: “${text}”`,
};

const { answer, sources } = content;

/** An answer people can check: a number after each claim opens its source, with feedback and the next questions. */
@Component({
  selector: "app-answer-with-sources",
  imports: [Card, Message, MessageActions, Reasoning, SourceMark, Sources, Suggestion, Suggestions],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-5 p-4 sm:p-6">
      <div liteMessage from="user">{{ content.question }}</div>
      <div liteMessage [actions]="actionsContent">
        <ng-template #actionsContent>
          <div class="flex flex-wrap items-center gap-2">
            <button liteSources [items]="sources"></button>
            <div liteMessageActions rateable [(rating)]="rating" [text]="answer.map((part) => part.text).join(' ')"></div>
          </div>
        </ng-template>
        <div liteReasoning [seconds]="content.seconds">
          @for (step of content.steps; track step) {
            <p>{{ step }}</p>
          }
        </div>
        @for (part of answer; track part.text) {
          <p>{{ part.text }}&ngsp;<button liteSourceMark [source]="sources[part.source]" [number]="part.source + 1"></button></p>
        }
      </div>
      <div class="flex flex-col gap-2 border-t border-line pt-4">
        <p class="text-caption font-medium text-fg-muted">{{ content.more }}</p>
        <ul liteSuggestions layout="list" [aria-label]="content.more">
          @for (text of content.suggestions; track text) {
            <li liteSuggestion (selected)="asked.set(content.asked($event))">{{ text }}</li>
          }
        </ul>
        <p role="status" class="text-caption text-fg-muted empty:hidden">{{ asked() || null }}</p>
      </div>
    </div>
  `,
})
export class AnswerWithSources {
  protected readonly rating = signal<MessageRating>(null);
  protected readonly asked = signal("");
  protected readonly content = content;
  protected readonly sources = sources;
  protected readonly answer = answer;
}
