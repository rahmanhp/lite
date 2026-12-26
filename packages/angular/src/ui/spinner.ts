import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";

const SIZES = { 16: "size-4", 20: "size-5", 24: "size-6", 32: "size-8" } as const;

/** Figma `Web / Spinner`: a `muted` ring with a `primary` arc; 16, 20, 24, 32. */
@Component({
  selector: "[liteSpinner]",
  host: {
    "data-slot": "spinner",
    viewBox: "0 0 24 24",
    fill: "none",
    "[attr.role]": "ownRole() ?? (label() ? 'status' : undefined)",
    "[attr.aria-label]": "ariaLabel() ?? label()",
    "[attr.aria-hidden]": "label() ? undefined : true",
    "[class]": "classes()",
  },
  template: `
    <svg:circle cx="12" cy="12" r="10" stroke-width="3" class="stroke-muted"></svg:circle>
    <svg:path d="M12 2a10 10 0 0 1 10 10" stroke-width="3" stroke-linecap="round" class="stroke-primary"></svg:path>
  `,
})
export class Spinner {
  readonly size = input<keyof typeof SIZES>(20);
  /** What is loading, for screen readers (role="status"). Omit only when nearby text already says it. */
  readonly label = input<string>();
  readonly ownRole = input<string>(undefined, { alias: "role" });
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("shrink-0 animate-spin", SIZES[this.size()], this.userClass()));
}
