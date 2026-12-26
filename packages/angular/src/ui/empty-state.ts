import { computed, Directive, input } from "@angular/core";
import { cn } from "@/lib/cn";

/** Figma `Web / Empty State`: First use or No results; icon, title, description and one action, centered. */
@Directive({ selector: "[liteEmptyState]", host: { "data-slot": "empty-state", "[class]": "classes()" } })
export class EmptyState {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex flex-col items-center gap-3 rounded-lg border border-line px-6 py-10 text-center [&>[data-slot=button]]:mt-1",
      this.userClass(),
    ),
  );
}

@Directive({ selector: "[liteEmptyStateDescription]", host: { "data-slot": "empty-state-description", "[class]": "classes()" } })
export class EmptyStateDescription {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("max-w-70 text-small text-fg-muted", this.userClass()));
}

@Directive({ selector: "[liteEmptyStateIcon]", host: { "data-slot": "empty-state-icon", "aria-hidden": "true", "[class]": "classes()" } })
export class EmptyStateIcon {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex size-12 items-center justify-center rounded-full bg-muted text-fg-muted [&_svg]:size-6", this.userClass()),
  );
}

@Directive({ selector: "[liteEmptyStateTitle]", host: { "data-slot": "empty-state-title", "[class]": "classes()" } })
export class EmptyStateTitle {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-h5 text-fg", this.userClass()));
}
