import { Directive, computed, input } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";

/** Figma `Web / Button`: Primary, Secondary, Ghost, Danger × sm 32, md 36, lg 44. */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-fg hover:bg-primary-hover",
        secondary: "border border-line bg-bg text-fg hover:bg-muted",
        ghost: "text-fg hover:bg-muted",
        danger: "bg-danger-solid text-primary-fg hover:bg-danger-solid/90",
      },
      size: {
        sm: "h-8 px-3 text-small [&_svg]:size-4",
        md: "h-9 px-4 text-small [&_svg]:size-4",
        lg: "h-11 px-5 text-body [&_svg]:size-5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/** Works on a `<button>` and on a link: `<a liteButton href=…>`. */
@Directive({ selector: "[liteButton]", host: { "data-slot": "button", "[class]": "classes()", "[attr.type]": "type() ?? own" } })
export class Button {
  readonly variant = input<VariantProps<typeof buttonVariants>["variant"]>();
  readonly size = input<VariantProps<typeof buttonVariants>["size"]>();
  readonly type = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(buttonVariants({ variant: this.variant(), size: this.size() }), this.more, this.userClass()),
  );
  /** Classes of a button that is built on this one. */
  protected readonly more: string = "";
  /** A `<button>` in a form sends it, unless it says otherwise. */
  protected readonly own = hostElement().localName === "button" ? "button" : null;
}
