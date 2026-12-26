import { Directive, InjectionToken, type Signal, type WritableSignal, effect, inject, input } from "@angular/core";
import { hostElement } from "./reactive";

/** What a Field gives the control in it. */
export type FieldState = {
  id: Signal<string>;
  messageId: Signal<string>;
  invalid: Signal<boolean>;
  disabled: Signal<boolean>;
  /** The control hands these on to the `<input>` inside. */
  forwarded: WritableSignal<boolean>;
};
/** Set by `liteFieldControl` on the same element. */
export const FIELD_CONTROL = new InjectionToken<FieldState>("FieldControl");

type Value = string | number | boolean | null | undefined;

/**
 * For components that are a box around a field: the attributes that belong to the field go on to the `<input>`, so
 * `<div liteTagInput id="to" aria-label="To">` works as if it were the field itself.
 */
@Directive({
  host: {
    "[attr.id]": "null",
    "[attr.name]": "null",
    "[attr.placeholder]": "null",
    "[attr.autocomplete]": "null",
    "[attr.inputmode]": "null",
    "[attr.autofocus]": "null",
    "[attr.required]": "null",
    "[attr.readonly]": "null",
    "[attr.maxlength]": "null",
    "[attr.minlength]": "null",
    "[attr.rows]": "null",
    "[attr.aria-label]": "null",
    "[attr.aria-labelledby]": "null",
    "[attr.aria-describedby]": "null",
    "[attr.aria-invalid]": "null",
  },
})
export abstract class InnerAttrs {
  readonly id = input<string>();
  readonly name = input<string>();
  readonly placeholder = input<string>();
  readonly autocomplete = input<string>();
  readonly inputmode = input<string>();
  readonly autofocus = input<boolean | "">();
  readonly required = input<boolean | "">();
  readonly readonly = input<boolean | "">();
  readonly maxlength = input<number | string>();
  readonly minlength = input<number | string>();
  readonly rows = input<number | string>();
  readonly ariaLabel = input<string | null>(undefined, { alias: "aria-label" });
  readonly ariaLabelledby = input<string | null>(undefined, { alias: "aria-labelledby" });
  readonly ariaDescribedby = input<string | null>(undefined, { alias: "aria-describedby" });
  readonly ariaInvalid = input<boolean | string | null>(undefined, { alias: "aria-invalid" });

  /** Taken here on purpose: an input that the component declares itself is its own business and stays out. */
  readonly forwarded: Record<string, Signal<Value>> = {
    id: this.id,
    name: this.name,
    placeholder: this.placeholder,
    autocomplete: this.autocomplete,
    inputmode: this.inputmode,
    autofocus: this.autofocus,
    required: this.required,
    readonly: this.readonly,
    maxlength: this.maxlength,
    minlength: this.minlength,
    rows: this.rows,
    "aria-label": this.ariaLabel,
    "aria-labelledby": this.ariaLabelledby,
    "aria-describedby": this.ariaDescribedby,
    "aria-invalid": this.ariaInvalid,
  };
  readonly field_ = inject(FIELD_CONTROL, { self: true, optional: true });

  constructor() {
    this.field_?.forwarded.set(true);
  }
}

/** On the field inside: takes what the component around it was given. */
@Directive({ selector: "[liteAttrs]" })
export class Attrs {
  readonly from = input.required<InnerAttrs>({ alias: "liteAttrs" });

  constructor() {
    const element = hostElement();
    const set = new Set<string>();
    effect(() => {
      const { forwarded, field_: field } = this.from();
      const byField: Record<string, Value> = field
        ? {
            id: field.id(),
            "aria-describedby": field.messageId(),
            "aria-invalid": field.invalid() || undefined,
            disabled: field.disabled() || undefined,
          }
        : {};
      for (const name of [...Object.keys(forwarded), "disabled"]) {
        const value = forwarded[name]?.() ?? byField[name];
        const isAria = name.startsWith("aria-");
        if (value === undefined || value === null || (value === false && !isAria)) {
          if (set.delete(name)) element.removeAttribute(name);
          continue;
        }
        set.add(name);
        element.setAttribute(name, value === true && !isAria ? "" : String(value));
      }
    });
  }
}
