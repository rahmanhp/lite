import { Component, ElementRef, signal, viewChild } from "@angular/core";
import { trashStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";

/** Example content: replace it with your own. */
const content = {
  title: "Memory",
  lead: "What the assistant remembers about you between chats.",
  use: "Use memory",
  useText: "Turn it off to start every chat fresh. Nothing is deleted.",
  list: "Memories",
  memories: [
    { id: 1, text: "Writes in Bahasa Indonesia with the team, in English for the site.", from: "From “Launch week plan”" },
    { id: 2, text: "Prefers short answers with the conclusion first.", from: "From “Survey questions”" },
    { id: 3, text: "Works on the Lite design system.", from: "Added by you" },
  ],
  added: "Added by you",
  forget: (text: string) => `Forget: ${text}`,
  forgotten: "Memory removed.",
  undo: "Undo",
  empty: "Nothing remembered yet.",
  field: "Something to remember",
  placeholder: "Something to remember",
  add: "Add",
} as const;

type Memory = { id: number; text: string; from: string };

/** Everything the assistant remembers, in plain sentences: read it, remove one with Undo, add one, or turn it all off. */
@Component({
  selector: "app-assistant-memory",
  imports: [Button, Card, Icon, IconButton, Input, Label, Switch],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-140 gap-5 p-4 sm:p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <div class="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
        <div>
          <label liteLabel for="memory-use">{{ content.use }}</label>
          <p id="memory-use-text" class="text-caption text-fg-muted">{{ content.useText }}</p>
        </div>
        <button liteSwitch id="memory-use" [checked]="true" aria-describedby="memory-use-text"></button>
      </div>
      @if (memories().length > 0) {
        <ul [attr.aria-label]="content.list" class="divide-y divide-line">
          @for (memory of memories(); track memory.id) {
            <li class="flex items-start justify-between gap-3 py-3">
              <div class="min-w-0">
                <p class="text-small wrap-anywhere">{{ memory.text }}</p>
                <p class="text-caption text-fg-muted">{{ memory.from }}</p>
              </div>
              <button
                liteIconButton
                size="sm"
                [aria-label]="content.forget(memory.text)"
                class="shrink-0 text-fg-muted"
                (click)="forget(memory)"
              >
                <svg [liteIcon]="trashStrokeIcon"></svg>
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="py-6 text-center text-small text-fg-muted">{{ content.empty }}</p>
      }
      <div role="status" class="empty:hidden">
        @if (before()) {
          <div class="flex items-center justify-between gap-3 rounded-md bg-muted py-1.5 pr-1.5 pl-3 text-small">
            {{ content.forgotten }}&ngsp;<button liteButton #undoRef size="sm" variant="ghost" (click)="onButtonClick()">
              {{ content.undo }}
            </button>
          </div>
        }
      </div>
      <form class="flex gap-2" (submit)="onFormSubmit($event)">
        <input
          liteInput
          [(value)]="draft"
          #fieldRef
          [aria-label]="content.field"
          [attr.placeholder]="content.placeholder"
          class="min-w-0 flex-1"
        />
        <button liteButton type="submit" variant="secondary">{{ content.add }}</button>
      </form>
    </div>
  `,
})
export class AssistantMemory {
  protected readonly memories = signal<Memory[]>([...content.memories]);
  protected readonly before = signal<Memory[] | null>(null);
  protected readonly draft = signal("");
  private next = content.memories.length + 1;
  private readonly undoRef = viewChild<unknown, ElementRef<HTMLButtonElement>>("undoRef", { read: ElementRef });
  protected readonly undo = elementOf(this.undoRef);
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  protected forget(memory: Memory) {
    this.before.set(this.memories());
    this.memories.set(this.memories().filter((other) => other.id !== memory.id));
    // The removed button had the focus: Undo is the next thing people may want.
    requestAnimationFrame(() => this.undo()?.focus());
  }
  protected onButtonClick() {
    const before = this.before();
    if (before) this.memories.set(before);
    this.before.set(null);
    this.field()?.focus();
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    const text = this.draft().trim();
    if (!text) return;
    this.memories.set([...this.memories(), { id: this.next, text, from: content.added }]);
    this.next += 1;
    this.before.set(null);
    this.draft.set("");
  }
  protected readonly content = content;
  protected readonly trashStrokeIcon = trashStrokeIcon;
}
