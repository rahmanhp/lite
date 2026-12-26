import { Component, booleanAttribute, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { type Content, Render } from "@/lib/render";

export const labelClass =
  "inline-flex items-center gap-1 text-small font-medium text-fg select-none peer-disabled:opacity-50 group-data-[disabled=true]:opacity-50";

export const labelTemplate = `
  <ng-content />
  @if (required()) {
    <span aria-hidden="true" class="text-danger">*</span>
  }
  @if (hint()) {
    <span class="font-regular text-fg-muted"><ng-container *liteRender="hint(); let text">{{ text }}</ng-container></span>
  }
`;

/** Figma `Web / Label`: Default, Required (`*` in `danger`), Optional (muted hint). Body/Small Medium. */
@Component({
  selector: "[liteLabel]",
  imports: [Render],
  host: { "data-slot": "label", "[class]": "classes()", "(mousedown)": "$event.detail > 1 ? $event.preventDefault() : null" },
  template: labelTemplate,
})
export class Label {
  /** Adds a `danger` asterisk (hidden from screen readers: mark the control `required` too). */
  readonly required = input(false, { transform: booleanAttribute });
  /** Muted text after the label, such as "(optional)". */
  readonly hint = input<Content>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(labelClass, this.userClass()));
}
