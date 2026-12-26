import { computed, Directive, inject, InjectionToken, input, signal, type Signal } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/** Figma `Web / Button Group`: joined segments in one `line` border with dividers; the active one on `muted`. */
const buttonGroupVariants = cva("inline-flex items-stretch divide-x divide-line overflow-hidden rounded-md border border-line bg-bg", {
  variants: { size: { sm: "h-8", md: "h-9", lg: "h-11" } },
  defaultVariants: { size: "md" },
});

const buttonGroupItemVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap text-fg transition-colors hover:bg-surface focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-muted aria-[current]:bg-muted [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: { size: { sm: "px-3 text-small", md: "px-4 text-small", lg: "px-5 text-body" } },
    defaultVariants: { size: "md" },
  },
);

type Size = VariantProps<typeof buttonGroupVariants>["size"];

const SizeContext = new InjectionToken<Signal<Size>>("SizeContext");

/** A row of related actions. Give it an `aria-label`; mark the active item with `aria-pressed`. */
@Directive({
  selector: "[liteButtonGroup]",
  providers: [{ provide: SizeContext, useFactory: () => inject(ButtonGroup).shared }],
  host: { role: "group", "data-slot": "button-group", "[class]": "classes()" },
})
export class ButtonGroup {
  readonly size = input<Size>("md");
  readonly shared = computed(() => this.size());
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(buttonGroupVariants({ size: this.size() }), this.userClass()));
}

@Directive({
  selector: "[liteButtonGroupItem]",
  host: { "data-slot": "button-group-item", "[attr.type]": "type()", "[class]": "classes()" },
})
export class ButtonGroupItem {
  readonly type = input<"button" | "submit" | "reset">("button");
  protected readonly size = inject(SizeContext, { optional: true }) ?? signal("md");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(buttonGroupItemVariants({ size: this.size() }), this.userClass()));
}
