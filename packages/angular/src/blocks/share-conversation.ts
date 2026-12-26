import { afterRenderEffect, Component, signal } from "@angular/core";
import { checkStrokeIcon, linkStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Message } from "@/components/ui/message";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Share this chat",
  lead: "People see a copy as it is now. New messages stay private.",
  part: "What to share",
  parts: { all: "The whole chat", last: "Only the last answer" },
  access: "Who can open it",
  accesses: { team: "People in Lite Design", link: "Anyone with the link" },
  preview: "Preview",
  turns: [
    { from: "user", text: "Give me three names for our team plan." },
    { from: "assistant", text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more." },
  ],
  linkLabel: "Link",
  link: "https://lite.design/share/8f2a41c7",
  copy: "Copy link",
  copied: "Copied",
} as const;

/** A link to a copy of a chat: how much of it, who can open it, and exactly what they will see. */
@Component({
  selector: "app-share-conversation",
  imports: [
    Button,
    Card,
    Icon,
    Input,
    Label,
    Message,
    Portal,
    RadioGroup,
    RadioGroupItem,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  ],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-120 gap-5 p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <div class="flex flex-col gap-2">
        <p id="share-part" class="text-small font-medium">{{ content.part }}</p>
        <div liteRadioGroup [(value)]="part" aria-labelledby="share-part">
          @for (item of Object.entries(content.parts); track item[0]) {
            @let value = item[0]; @let label = item[1];
            <div class="flex items-center gap-2">
              <button liteRadioGroupItem [attr.id]="'share-' + value" [value]="value"></button>
              <label liteLabel [attr.for]="'share-' + value" class="font-regular">{{ label }}</label>
            </div>
          }
        </div>
      </div>
      <section [attr.aria-label]="content.preview" class="flex flex-col gap-4 rounded-lg border border-line p-4">
        @for (turn of content.turns.filter((turn) => part() === 'all' || turn.from === 'assistant'); track turn.from) {
          <div liteMessage [from]="turn.from">{{ turn.text }}</div>
        }
      </section>
      <div class="flex flex-col gap-1.5">
        <label liteLabel for="share-access">{{ content.access }}</label>
        <ng-container liteSelect value="team">
          <button liteSelectTrigger id="share-access" class="w-full">
            <span liteSelectValue></span>
          </button>
          <div *litePortal liteSelectContent>
            @for (item of Object.entries(content.accesses); track item[0]) {
              @let value = item[0]; @let label = item[1];
              <div liteSelectItem [value]="value">{{ label }}</div>
            }
          </div>
        </ng-container>
      </div>
      <div class="flex flex-wrap gap-2">
        <input
          liteInput
          readonly
          [aria-label]="content.linkLabel"
          [value]="content.link"
          (focus)="$any($event.target).select()"
          class="min-w-40 flex-1"
        />
        <button liteButton (click)="onButtonClick()">
          @if (copied()) {
            <svg [liteIcon]="checkStrokeIcon"></svg>
          } @else {
            <svg [liteIcon]="linkStrokeIcon"></svg>
          }
          <span aria-live="polite">{{ copied() ? content.copied : content.copy }}</span>
        </button>
      </div>
    </div>
  `,
})
export class ShareConversation {
  protected readonly part = signal("all");
  protected readonly copied = signal(false);
  protected async onButtonClick() {
    await navigator.clipboard?.writeText(content.link);
    this.copied.set(true);
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly linkStrokeIcon = linkStrokeIcon;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.copied()) return;
      const timer = setTimeout(() => this.copied.set(false), 2000);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
