import { Component, booleanAttribute, computed, input, model } from "@angular/core";
import { checkStrokeIcon, minusStrokeIcon } from "@liteds/icons-angular";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { formControl } from "@/lib/form";
import { Icon } from "@/lib/icon";

/** Figma `Web / Checkbox`: Off (`line-strong` border), On and Mixed (`primary`); box 14, 16, 20. */
export const checkboxVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm border border-line-strong bg-bg text-primary-fg transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary",
  {
    variants: {
      size: {
        sm: "size-3.5 [&_svg]:size-3",
        md: "size-4 [&_svg]:size-3.5",
        lg: "size-5 [&_svg]:size-4.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/** `<button liteCheckbox [(checked)]="agreed" aria-label="I agree"></button>`; `"indeterminate"` is Mixed. */
@Component({
  selector: "[liteCheckbox]",
  imports: [Icon],
  host: {
    "[attr.name]": "null",
    type: "button",
    role: "checkbox",
    "data-slot": "checkbox",
    "[class]": "classes()",
    "[attr.aria-checked]": "checked() === 'indeterminate' ? 'mixed' : checked()",
    "[attr.aria-required]": "required() || null",
    "[attr.data-state]": "state()",
    "[attr.data-disabled]": "isDisabled() ? '' : null",
    "[attr.disabled]": "isDisabled() ? '' : null",
    "(click)": "checked.set(checked() !== true)",
    "(keydown.enter)": "$event.preventDefault()",
  },
  template: `
    @if (checked()) {
      <span
        [attr.data-state]="state()"
        [attr.data-disabled]="isDisabled() ? '' : null"
        style="pointer-events: none"
        class="group flex items-center justify-center"
      >
        <svg [liteIcon]="checkIcon" class="group-data-[state=indeterminate]:hidden"></svg>
        <svg [liteIcon]="minusIcon" class="hidden group-data-[state=indeterminate]:block"></svg>
      </span>
      @if (name() && checked() === true) {
        <input type="hidden" aria-hidden="true" [name]="name()" [value]="value()" />
      }
    }
  `,
})
export class Checkbox {
  readonly checked = model<boolean | "indeterminate">(false);
  readonly size = input<VariantProps<typeof checkboxVariants>["size"]>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly name = input<string>();
  /** What a form sends while it is on. */
  readonly value = input("on");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(checkboxVariants({ size: this.size() }), this.userClass()));
  protected readonly state = computed(() =>
    this.checked() === "indeterminate" ? "indeterminate" : this.checked() ? "checked" : "unchecked",
  );
  protected readonly isDisabled = formControl(this.checked, this.disabled);
  protected readonly checkIcon = checkStrokeIcon;
  protected readonly minusIcon = minusStrokeIcon;
}
