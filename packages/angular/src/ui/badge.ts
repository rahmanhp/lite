import { booleanAttribute, Component, computed, input } from "@angular/core";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";

/** Figma `Web / Badge`: six variants, sm 20 (Caption) and md 24 (Body/Small), optional dot. */
export const badgeVariants = cva("inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium whitespace-nowrap [&_svg]:shrink-0", {
  variants: {
    variant: {
      default: "bg-primary text-primary-fg",
      secondary: "bg-muted text-fg",
      outline: "border border-line-strong text-fg",
      success: "bg-success-subtle text-success",
      warning: "bg-warning-subtle text-warning",
      danger: "bg-danger-subtle text-danger",
    },
    size: {
      sm: "h-5 px-2 text-caption [&_svg]:size-3",
      md: "h-6 px-2.5 text-small [&_svg]:size-3.5",
    },
  },
  defaultVariants: { variant: "default", size: "sm" },
});

@Component({
  selector: "[liteBadge]",
  host: { "data-slot": "badge", "[class]": "classes()" },
  template: `
    @if (dot()) {
      <span aria-hidden="true" class="size-1.5 rounded-full bg-current"></span>
    }
    <ng-content />
  `,
})
export class Badge {
  readonly size = input<"sm" | "md">();
  readonly variant = input<"success" | "warning" | "danger" | "secondary" | "default" | "outline">();
  /** A 6px dot in the text color before the label. */
  readonly dot = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(badgeVariants({ variant: this.variant(), size: this.size() }), this.userClass()));
}
