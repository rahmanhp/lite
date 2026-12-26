import { Directive, computed, input } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/** Figma `Web / Link`: Body/Small Medium, Default (`link`) or Muted (`fg-muted`, `fg` on hover). */
export const linkVariants = cva(
  "inline-flex items-center gap-1 rounded-sm text-small font-medium underline-offset-4 transition-colors [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        default: "text-link hover:underline",
        muted: "text-fg-muted hover:text-fg",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

/** `<a liteLink routerLink="/docs">` */
@Directive({ selector: "[liteLink]", host: { "data-slot": "link", "[class]": "classes()" } })
export class Link {
  readonly tone = input<VariantProps<typeof linkVariants>["tone"]>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(linkVariants({ tone: this.tone() }), this.userClass()));
}
