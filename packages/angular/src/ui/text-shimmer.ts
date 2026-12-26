import { computed, Directive, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { type TextTag } from "./effect-utils";

/** Text with a band of light that passes over it, for something that is being worked on. */
@Directive({
  selector: "[liteTextShimmer]",
  host: { "data-slot": "text-shimmer", "[class]": "classes()", "[style]": "{ animationDuration: duration() + 's', ...style() }" },
})
export class TextShimmer {
  readonly style = input<Record<string, string | number>>();
  /** Seconds for one pass of the light. */
  readonly duration = input(2.4, { transform: numberAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("-mb-[0.15em] animate-shimmer bg-shimmer pb-[0.15em]", this.userClass()));
}
