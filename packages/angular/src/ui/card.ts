import { computed, Directive, input } from "@angular/core";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";

/** Figma `Web / Card`: Outlined (`line` border) or Elevated (Elevation/md); padding 20, gap 16, radius lg. */
export const cardVariants = cva("flex flex-col gap-4 rounded-lg bg-bg p-5 text-fg", {
  variants: {
    variant: {
      outlined: "border border-line",
      elevated: "shadow-md",
    },
  },
  defaultVariants: { variant: "outlined" },
});

@Directive({ selector: "[liteCard]", host: { "data-slot": "card", "[class]": "classes()" } })
export class Card {
  readonly variant = input<"outlined" | "elevated">();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(cardVariants({ variant: this.variant() }), this.userClass()));
}

@Directive({ selector: "[liteCardContent]", host: { "data-slot": "card-content", "[class]": "classes()" } })
export class CardContent {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-col gap-1", this.userClass()));
}

@Directive({ selector: "[liteCardDescription]", host: { "data-slot": "card-description", "[class]": "classes()" } })
export class CardDescription {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-small text-fg-muted", this.userClass()));
}

@Directive({ selector: "[liteCardFooter]", host: { "data-slot": "card-footer", "[class]": "classes()" } })
export class CardFooter {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex items-center gap-2", this.userClass()));
}

@Directive({ selector: "[liteCardHeader]", host: { "data-slot": "card-header", "[class]": "classes()" } })
export class CardHeader {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-col gap-1", this.userClass()));
}

@Directive({ selector: "[liteCardTitle]", host: { "data-slot": "card-title", "[class]": "classes()" } })
export class CardTitle {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-h5", this.userClass()));
}
