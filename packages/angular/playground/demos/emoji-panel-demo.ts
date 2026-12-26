import { Component } from "@angular/core";
import { EmojiPicker } from "@/components/ui/emoji-picker";

/** The panel on its own, always open. */
@Component({
  selector: "app-emoji-panel-demo",
  imports: [EmojiPicker],
  host: { class: "contents" },
  template: ` <div liteEmojiPicker class="border border-line text-left"></div> `,
})
export class EmojiPanelDemo {}
