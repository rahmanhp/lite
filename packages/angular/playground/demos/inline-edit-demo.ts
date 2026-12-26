import { booleanAttribute, Component, input } from "@angular/core";
import { InlineEdit } from "@/components/ui/inline-edit";
import { inputsDemo as c } from "@/content/inputs-demo";

/** `failing` answers with an error, to show what happens to the text then. */
@Component({
  selector: "app-inline-edit-demo",
  imports: [InlineEdit],
  host: { class: "contents" },
  template: `
    <div
      liteInlineEdit
      [label]="failing() ? c.inlineEdit.failing : c.inlineEdit.label"
      [value]="failing() ? c.inlineEdit.failingValue : c.inlineEdit.value"
      [placeholder]="c.inlineEdit.placeholder"
      required
      [onSave]="onInlineEditSave"
      [class]="userClass()"
    ></div>
  `,
})
export class InlineEditDemo {
  readonly failing = input(false, { transform: booleanAttribute });
  protected readonly onInlineEditSave = () => {
    new Promise<void>((done, fail) => setTimeout(() => (this.failing() ? fail(new Error("demo")) : done()), 700));
  };
  readonly userClass = input("", { alias: "class" });
  protected readonly c = c;
}
