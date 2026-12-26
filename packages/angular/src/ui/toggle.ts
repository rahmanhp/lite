import { Directive, booleanAttribute, computed, input, model } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/** Figma `Web / Toggle`: Off (transparent, `surface` on hover) or On (`muted`). sm 32, md 36, lg 44. */
export const toggleVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap text-fg transition-colors hover:bg-surface disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-muted [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      size: {
        sm: "h-8 px-2 text-small [&_svg]:size-4",
        md: "h-9 px-3 text-small [&_svg]:size-4.5",
        lg: "h-11 px-4 text-body [&_svg]:size-5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

@Directive({
  selector: "[liteToggle]",
  host: {
    type: "button",
    "data-slot": "toggle",
    "[class]": "classes()",
    "[attr.aria-pressed]": "pressed()",
    "[attr.data-state]": "pressed() ? 'on' : 'off'",
    "[attr.data-disabled]": "disabled() ? '' : null",
    "[attr.disabled]": "disabled() ? '' : null",
    "(click)": "pressed.set(!pressed())",
  },
})
export class Toggle {
  readonly pressed = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly size = input<VariantProps<typeof toggleVariants>["size"]>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(toggleVariants({ size: this.size() }), this.userClass()));
}
