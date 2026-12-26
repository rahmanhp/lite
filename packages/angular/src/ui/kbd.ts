import { computed, Directive, input } from "@angular/core";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";

/** Figma `Web / Kbd`: `surface` key with a `line` border (2px at the bottom), mono text; sm 20, md 24. */
export const kbdVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-sm border border-b-2 border-line bg-surface px-1.5 font-mono text-code text-fg-muted",
  {
    variants: {
      size: {
        sm: "h-5",
        md: "h-6",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

@Directive({ selector: "[liteKbd]", host: { "data-slot": "kbd", "[class]": "classes()" } })
export class Kbd {
  readonly size = input<"sm" | "md">();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(kbdVariants({ size: this.size() }), this.userClass()));
}
