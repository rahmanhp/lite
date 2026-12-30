import { booleanAttribute, computed, Directive, effect, input } from "@angular/core";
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
      // The label keeps its place, so the button keeps its width, and a ring turns over it.
      loading: {
        true: "relative text-transparent! after:absolute after:size-4 after:animate-spin after:rounded-full after:border-2 *:opacity-0 disabled:opacity-100 aria-disabled:opacity-100",
      },
    },
    compoundVariants: [
      { loading: true, variant: ["primary", "danger"], class: "after:border-primary-fg/30 after:border-t-primary-fg" },
      { loading: true, variant: ["secondary", "ghost"], class: "after:border-fg/20 after:border-t-fg" },
      { loading: true, size: "lg", class: "after:size-5" },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/** Works on a `<button>` and on a link: `<a liteButton href=…>`. */
@Directive({
  selector: "[liteButton]",
  host: {
    "data-slot": "button",
    "[class]": "classes()",
    "[attr.type]": "type() ?? own",
    "[attr.aria-busy]": "loading() || undefined",
    "[attr.aria-disabled]": "loading() || undefined",
  },
})
export class Button {
  readonly variant = input<VariantProps<typeof buttonVariants>["variant"]>();
  readonly size = input<VariantProps<typeof buttonVariants>["size"]>();
  readonly type = input<string>();
  /** Shows a turning ring in place of the label and takes no clicks, while the action runs. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(buttonVariants({ variant: this.variant(), size: this.size(), loading: this.loading() }), this.more, this.userClass()),
  );
  /** Classes of a button that is built on this one. */
  protected readonly more: string = "";
  /** A `<button>` in a form sends it, unless it says otherwise. */
  protected readonly own = hostElement().localName === "button" ? "button" : null;

  constructor() {
    const host = hostElement() as HTMLButtonElement;
    // `aria-disabled` stops the pointer; this stops the keyboard too, and gives back the button's own state after it.
    effect((onCleanup) => {
      if (!this.loading() || this.own === null) return;
      const before = host.disabled;
      host.disabled = true;
      onCleanup(() => (host.disabled = before));
    });
  }
}
