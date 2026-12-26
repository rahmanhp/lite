import { Directive, computed, input } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";

/** Figma `Web / Icon Button`: a square button with one icon. sm 32 (icon 16), md 36 (18), lg 44 (20). */
export const iconButtonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-fg hover:bg-primary-hover",
        secondary: "border border-line bg-bg text-fg hover:bg-muted",
        ghost: "text-fg hover:bg-muted",
      },
      size: {
        sm: "size-8 [&_svg]:size-4",
        md: "size-9 [&_svg]:size-4.5",
        lg: "size-11 [&_svg]:size-5",
      },
    },
    defaultVariants: { variant: "ghost", size: "md" },
  },
);

export type IconButtonSize = VariantProps<typeof iconButtonVariants>["size"];

/** Give it an `aria-label`: an icon alone has no name for screen readers. */
@Directive({ selector: "[liteIconButton]", host: { "data-slot": "icon-button", "[class]": "classes()", "[attr.type]": "type() ?? own" } })
export class IconButton {
  readonly variant = input<VariantProps<typeof iconButtonVariants>["variant"]>();
  readonly size = input<IconButtonSize>();
  readonly type = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(iconButtonVariants({ variant: this.variant(), size: this.size() }), this.more, this.userClass()),
  );
  /** Classes of a button that is built on this one. */
  protected readonly more: string = "";
  /** A `<button>` in a form sends it, unless it says otherwise. */
  protected readonly own = hostElement().localName === "button" ? "button" : null;
}
