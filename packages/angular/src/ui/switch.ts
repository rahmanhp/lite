import { Component, booleanAttribute, computed, input, model } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { formControl } from "@/lib/form";

/** Figma `Web / Switch`: track `line-strong` (Off) or `primary` (On), white thumb; sm 28×16, md 36×20. */
export const switchVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center rounded-full bg-line-strong px-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary",
  {
    variants: {
      size: {
        sm: "h-4 w-7",
        md: "h-5 w-9",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const THUMB = { sm: "size-3 data-[state=checked]:translate-x-3", md: "size-4 data-[state=checked]:translate-x-4" } as const;

/** `<button liteSwitch [(checked)]="on" aria-label="Wi-Fi"></button>` */
@Component({
  selector: "[liteSwitch]",
  host: {
    "[attr.name]": "null",
    type: "button",
    role: "switch",
    "data-slot": "switch",
    "[class]": "classes()",
    "[attr.value]": "value()",
    "[attr.aria-checked]": "checked()",
    "[attr.aria-required]": "required() || null",
    "[attr.data-state]": "checked() ? 'checked' : 'unchecked'",
    "[attr.data-disabled]": "isDisabled() ? '' : null",
    "[attr.disabled]": "isDisabled() ? '' : null",
    "(click)": "checked.set(!checked())",
  },
  template: `
    <span [attr.data-state]="checked() ? 'checked' : 'unchecked'" [class]="thumb()"></span>
    @if (name() && checked()) {
      <input type="hidden" aria-hidden="true" [name]="name()" [value]="value()" />
    }
  `,
})
export class Switch {
  readonly checked = model(false);
  readonly size = input<VariantProps<typeof switchVariants>["size"]>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly name = input<string>();
  /** What a form sends while it is on. */
  readonly value = input("on");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(switchVariants({ size: this.size() }), this.userClass()));
  protected readonly thumb = computed(() =>
    cn("pointer-events-none block rounded-full bg-primary-fg shadow-sm transition-transform", THUMB[this.size() ?? "md"]),
  );
  protected readonly isDisabled = formControl(this.checked, this.disabled);
}
