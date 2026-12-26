import { Component, Directive, booleanAttribute, computed, forwardRef, inject, input, signal } from "@angular/core";
import { warningStrokeIcon } from "@liteds/icons-angular";
import { FIELD_CONTROL, type FieldState } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { uid } from "@/lib/reactive";
import { Render } from "@/lib/render";
import { Label, labelTemplate } from "./label";

/** Figma `Web / Field`: Label, control and help or error message, 6px apart. Wires ids and ARIA for you. */
@Directive({
  selector: "[liteField]",
  host: { "data-slot": "field", "[class]": "classes()", "[attr.data-disabled]": "disabled() || null", "[attr.id]": "null" },
})
export class Field {
  /** Error state: the control gets `aria-invalid` and the message turns `danger` with a warning icon. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ownId = input<string>(undefined, { alias: "id" });
  private readonly autoId = uid();
  /** The id of the control; the message gets the same with `-message`. */
  readonly id = computed(() => this.ownId() ?? this.autoId);
  readonly messageId = computed(() => `${this.id()}-message`);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("group flex flex-col gap-1.5", this.userClass()));
}

@Component({ selector: "label[liteFieldLabel]", imports: [Render], host: { "[attr.for]": "field.id()" }, template: labelTemplate })
export class FieldLabel extends Label {
  protected readonly field = inject(Field);
}

/** On the control (Input, Textarea, a Select trigger…): gives it the field's id, state and description. */
@Directive({
  selector: "[liteFieldControl]",
  providers: [{ provide: FIELD_CONTROL, useExisting: forwardRef(() => FieldControl) }],
  host: {
    "[attr.id]": "forwarded() ? null : id()",
    "[attr.aria-describedby]": "forwarded() ? null : messageId()",
    "[attr.aria-invalid]": "(!forwarded() && invalid()) || null",
    "[attr.disabled]": "!forwarded() && disabled() ? '' : null",
  },
})
export class FieldControl implements FieldState {
  private readonly field = inject(Field);
  readonly id = this.field.id;
  readonly messageId = this.field.messageId;
  readonly invalid = this.field.invalid;
  readonly disabled = this.field.disabled;
  readonly forwarded = signal(false);
}

@Component({
  selector: "[liteFieldMessage]",
  imports: [Icon],
  host: { "data-slot": "field-message", "[id]": "field.messageId()", "[class]": "classes()" },
  template: `
    @if (field.invalid()) {
      <svg [liteIcon]="warningIcon"></svg>
    }
    <ng-content />
  `,
})
export class FieldMessage {
  protected readonly field = inject(Field);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex items-center gap-1 text-caption [&_svg]:size-3.5 [&_svg]:shrink-0",
      this.field.invalid() ? "text-danger" : "text-fg-muted",
      this.userClass(),
    ),
  );
  protected readonly warningIcon = warningStrokeIcon;
}
