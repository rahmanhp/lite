import { Component, Directive, booleanAttribute, computed, inject, input, model } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { formControl } from "@/lib/form";
import { Roving, rovingIndex } from "@/lib/roving";

@Directive({
  selector: "[liteRadioGroup]",
  host: {
    "[attr.name]": "null",
    role: "radiogroup",
    "data-slot": "radio-group",
    "data-lite-roving-group": "",
    "[class]": "classes()",
    "[attr.aria-required]": "required() || null",
    "[attr.data-disabled]": "isDisabled() ? '' : null",
  },
})
export class RadioGroup extends Roving {
  /** The chosen option. Set `value` for the start, `[(value)]` to follow it. */
  readonly value = model<string>("");
  readonly name = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  override readonly orientation = input<"horizontal" | "vertical" | undefined>(undefined);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("grid gap-3", this.userClass()));
  readonly isDisabled = formControl(this.value, this.disabled);

  protected override moved(item: HTMLElement) {
    item.click();
  }
}

/** Figma `Web / Radio`: Off (`line-strong` ring), On (`primary` with a `primary-fg` dot); 14, 16, 20. */
export const radioVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-bg transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger data-[state=checked]:border-primary data-[state=checked]:bg-primary",
  {
    variants: {
      size: {
        sm: "size-3.5 [&_span]:size-1.5",
        md: "size-4 [&_span]:size-1.5",
        lg: "size-5 [&_span]:size-2",
      },
    },
    defaultVariants: { size: "md" },
  },
);

@Component({
  selector: "[liteRadioGroupItem]",
  host: {
    type: "button",
    role: "radio",
    "data-slot": "radio-group-item",
    "data-lite-roving": "",
    "[class]": "classes()",
    "[attr.tabindex]": "tabindex()",
    "[attr.value]": "value()",
    "[attr.aria-checked]": "checked()",
    "[attr.data-state]": "checked() ? 'checked' : 'unchecked'",
    "[attr.data-disabled]": "isDisabled() ? '' : null",
    "[attr.disabled]": "isDisabled() ? '' : null",
    "(click)": "group.value.set(value())",
    "(keydown.enter)": "$event.preventDefault()",
  },
  template: `
    @if (checked()) {
      <span data-state="checked" class="rounded-full bg-primary-fg"></span>
      @if (group.name(); as name) {
        <input type="hidden" aria-hidden="true" [name]="name" [value]="value()" />
      }
    }
  `,
})
export class RadioGroupItem {
  protected readonly group = inject(RadioGroup);
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly size = input<VariantProps<typeof radioVariants>["size"]>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(radioVariants({ size: this.size() }), this.userClass()));
  protected readonly checked = computed(() => this.group.value() === this.value());
  protected readonly isDisabled = computed(() => this.disabled() || this.group.isDisabled());
  protected readonly tabindex = rovingIndex(
    this.group,
    this.checked,
    computed(() => Boolean(this.group.value())),
  );
}
