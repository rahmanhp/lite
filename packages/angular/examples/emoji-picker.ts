import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [Button, EmojiPicker, Popover, PopoverContent, PopoverTrigger, Portal],
  template: `
    <ng-container litePopover>
      <button litePopoverTrigger liteButton variant="secondary">Add an emoji</button>
      <div *litePortal litePopoverContent class="w-auto p-0">
        <div liteEmojiPicker (selected)="react($event)"></div>
      </div>
    </ng-container>
  `,
})
export class Example {}
