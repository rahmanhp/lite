import { Component, Directive, booleanAttribute, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";

/** Figma `Web / Separator`: a 1px `line`, Horizontal or Vertical. Decorative by default. */
@Directive({
  selector: "[liteSeparator]",
  host: {
    "data-slot": "separator",
    "[class]": "classes()",
    "[attr.data-orientation]": "orientation()",
    "[attr.role]": "decorative() ? 'none' : 'separator'",
    "[attr.aria-orientation]": "!decorative() && orientation() === 'vertical' ? 'vertical' : null",
  },
})
export class Separator {
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  readonly decorative = input(true, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "shrink-0 bg-line data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
      this.userClass(),
    ),
  );
}

/** Figma `Web / Separator`, Label: text such as "or" between two lines. */
@Component({
  selector: "[liteSeparatorLabel]",
  imports: [Separator],
  host: { "data-slot": "separator-label", "[class]": "classes()" },
  template: `
    <div liteSeparator class="flex-1"></div>
    <ng-content />
    <div liteSeparator class="flex-1"></div>
  `,
})
export class SeparatorLabel {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full items-center gap-3 text-caption text-fg-muted", this.userClass()));
}
