import { afterRenderEffect, Component, signal } from "@angular/core";
import { sparkleStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { RichTextEditor, richTextStyles } from "@/components/ui/rich-text-editor";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Invitation to the open day",
  text: "Text",
  start:
    "<p>Hello everyone,</p><p>We would like to take this opportunity to inform you that our studio is going to be opening its doors to visitors on 16 January, from 10:00 until 16:00.</p><p>It would be really very nice if you could come.</p>",
  ask: "Help me with this text",
  /** The example answers with fixed texts. Ask your model here instead. */
  helps: {
    Shorter:
      "<p>Hello everyone,</p><p>Our studio is open to visitors on <strong>16 January, 10:00 to 16:00</strong>.</p><p>Come and see us!</p>",
    Friendlier:
      "<p>Hi all!</p><p>On <strong>16 January</strong> we open the doors of our studio, and we would love to show you around. Drop by any time between 10:00 and 16:00.</p><p>See you there?</p>",
    "Add a list":
      "<p>Hello everyone,</p><p>Our studio is open on <strong>16 January</strong>.</p><ul><li><p>10:00 to 16:00, come when you like</p></li><li><p>Meet the team and try the tools</p></li><li><p>Take a print home</p></li></ul>",
  } as Record<string, string>,
  writing: "Writing",
  suggestion: (help: string) => `Suggestion: ${help.toLowerCase()}`,
  use: "Use this",
  drop: "Keep mine",
  used: "Your text was replaced.",
  undo: "Undo",
};

/** A text with help beside it: the assistant writes a suggestion under it, and nothing changes until people say so. */
@Component({
  selector: "app-writing-assistant",
  imports: [Button, Icon, RichTextEditor, Suggestion, Suggestions, TypingIndicator],
  host: { class: "contents" },
  template: `
    @let help = this.help();
    <div class="flex w-full max-w-160 flex-col gap-4">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <div liteRichTextEditor [(value)]="text" [aria-label]="content.text"></div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p class="flex items-center gap-1.5 text-small text-fg-muted">
          <svg [liteIcon]="sparkleStrokeIcon" class="size-4 text-link"></svg>&ngsp;{{ content.ask }}
        </p>
        <ul liteSuggestions [aria-label]="content.ask">
          @for (name of Object.keys(content.helps); track name) {
            <li liteSuggestion class="bg-bg" (selected)="this.help.set(name); ready.set(false); before.set(null)">{{ name }}</li>
          }
        </ul>
      </div>
      @if (help) {
        <section [attr.aria-label]="content.suggestion(help)" class="rounded-lg border border-line bg-bg">
          @if (ready()) {
            <p role="status" class="px-4 pt-4 text-caption font-medium text-fg-muted">{{ content.suggestion(help) }}</p>
            <!-- Only show HTML from a model after cleaning it. -->
            <div [class]="cn('animate-fade-in p-4', richTextStyles)" [innerHTML]="content.helps[help]"></div>
            <div class="flex justify-end gap-2 border-t border-line p-3">
              <button liteButton size="sm" variant="ghost" (click)="close()">{{ content.drop }}</button>
              <button liteButton size="sm" (click)="onButtonClick()">{{ content.use }}</button>
            </div>
          } @else {
            <div class="p-4">
              <div liteTypingIndicator [label]="content.writing"></div>
            </div>
          }
        </section>
      }
      @if (before() !== null) {
        <p role="status" class="flex items-center gap-2 text-small text-fg-muted">
          {{ content.used }}&ngsp;<button liteButton size="sm" variant="ghost" (click)="onButtonClick2()">{{ content.undo }}</button>
        </p>
      }
    </div>
  `,
})
export class WritingAssistant {
  protected readonly text = signal(content.start);
  protected readonly before = signal<string | null>(null);
  protected readonly help = signal<string | null>(null);
  protected readonly ready = signal(false);
  protected close() {
    this.help.set(null);
    this.ready.set(false);
  }
  protected onButtonClick() {
    const help = this.help();
    if (!help) return;
    this.before.set(this.text());
    this.text.set(content.helps[help]);
    this.close();
  }
  protected onButtonClick2() {
    const before = this.before();
    if (before !== null) this.text.set(before);
    this.before.set(null);
  }
  protected readonly content = content;
  protected readonly sparkleStrokeIcon = sparkleStrokeIcon;
  protected readonly Object = Object;
  protected readonly cn = cn;
  protected readonly richTextStyles = richTextStyles;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.help() || this.ready()) return;
      const timer = setTimeout(() => this.ready.set(true), 1200);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
