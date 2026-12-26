import { booleanAttribute, Component, input } from "@angular/core";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { inputsDemo as c } from "@/content/inputs-demo";

/** The editor brings its own library, so only the page that shows it loads it. */
@Component({
  selector: "app-rich-text-editor-demo",
  imports: [RichTextEditor],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-140 text-left">
      <div
        liteRichTextEditor
        [aria-label]="c.editor.label"
        [placeholder]="c.editor.placeholder"
        [value]="empty() ? '' : c.editor.html"
        [disabled]="disabled()"
      ></div>
    </div>
  `,
})
export class RichTextEditorDemo {
  readonly empty = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly c = c;
}
