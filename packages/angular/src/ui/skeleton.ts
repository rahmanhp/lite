import { computed, Directive, input } from "@angular/core";
import { cn } from "@/lib/cn";

/** Figma `Web / Skeleton`: `muted` blocks (text lines r4, avatars round, media r12) that pulse while loading. */
@Directive({ selector: "[liteSkeleton]", host: { "data-slot": "skeleton", "aria-hidden": "true", "[class]": "classes()" } })
export class Skeleton {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("animate-pulse rounded-sm bg-muted", this.userClass()));
}
