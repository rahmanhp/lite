import { Component, signal } from "@angular/core";
import { smileyStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { inputsDemo as c } from "@/content/inputs-demo";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** A button that opens the picker, and the emoji that were picked. */
@Component({
  selector: "app-emoji-picker-demo",
  imports: [Button, EmojiPicker, Icon, Popover, PopoverContent, PopoverTrigger, Portal],
  host: { class: "contents" },
  template: `
    <div class="flex flex-col items-center gap-3">
      <p aria-live="polite" class="flex h-8 items-center gap-1 text-h4">
        @if (picked().length === 0) {
          <span class="text-small font-regular text-fg-muted">{{ c.emoji.empty }}</span>
        } @else {
          @for (emoji of picked(); track "" + emoji + $index; let i = $index) {
            <span class="animate-spring-in">{{ emoji }}</span>
          }
        }
      </p>
      <ng-container litePopover [(open)]="open">
        <button litePopoverTrigger liteButton variant="secondary"><svg [liteIcon]="smileyStrokeIcon"></svg>{{ c.emoji.add }}</button>
        <div *litePortal litePopoverContent [aria-label]="c.emoji.label" align="center" [collisionPadding]="16" class="w-auto p-0">
          <div liteEmojiPicker (selected)="onEmojiPickerSelect($event)"></div>
        </div>
      </ng-container>
    </div>
  `,
})
export class EmojiPickerDemo {
  protected readonly open = signal(false);
  protected readonly picked = signal<string[]>([]);
  protected onEmojiPickerSelect(emoji: string) {
    this.picked.set([...this.picked(), emoji].slice(-6));
    this.open.set(false);
  }
  protected readonly c = c;
  protected readonly smileyStrokeIcon = smileyStrokeIcon;
}
