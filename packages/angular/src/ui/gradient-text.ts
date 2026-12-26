import { booleanAttribute, computed, Directive, input, numberAttribute } from "@angular/core";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { type TextTag } from "./effect-utils";

/** The colors are text tokens, so they keep their contrast in Light and Dark. */
export const gradientTextVariants = cva(
  "-mb-[0.15em] bg-linear-to-r bg-clip-text pb-[0.15em] text-transparent [-webkit-box-decoration-break:clone] [box-decoration-break:clone]",
  {
    variants: {
      tone: {
        brand: "from-link via-info to-link",
        cool: "from-info via-success to-info",
        warm: "from-danger via-warning to-danger",
        fade: "from-fg via-fg-muted to-fg",
      },
      animate: { true: "animate-gradient-pan bg-size-[200%_100%]", false: "" },
    },
    defaultVariants: { tone: "brand", animate: false },
  },
);

/** Text in a gradient of two Lite colors, for one word or line in a large heading. */
@Directive({
  selector: "[liteGradientText]",
  host: { "data-slot": "gradient-text", "[class]": "classes()", "[style]": "{ '--effect-duration': duration() + 's', ...style() }" },
})
export class GradientText {
  readonly style = input<Record<string, string | number>>();
  readonly animate = input(false, { transform: booleanAttribute });
  readonly tone = input<"fade" | "brand" | "cool" | "warm">();
  /** Seconds for the colors to move there and back. */
  readonly duration = input(8, { transform: numberAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(gradientTextVariants({ tone: this.tone(), animate: this.animate() }), this.userClass()));
}
