import { booleanAttribute, Component, computed, Directive, input } from "@angular/core";
import { chevronLeftStrokeIcon, chevronRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { buttonVariants } from "./button";

/** Figma `Web / Pagination`: Full (numbered pages) or Simple ("Page 2 of 10" with arrows). Name it with `aria-label`. */
@Directive({ selector: "[litePagination]", host: { "data-slot": "pagination" } })
export class Pagination {}

@Directive({ selector: "[litePaginationContent]", host: { "data-slot": "pagination-content", "[class]": "classes()" } })
export class PaginationContent {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-wrap items-center gap-1", this.userClass()));
}

@Component({ selector: "[litePaginationEllipsis]", host: { "aria-hidden": "true", "[class]": "classes()" }, template: ` … ` })
export class PaginationEllipsis {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("inline-flex size-8 items-center justify-center text-small font-semibold text-fg-muted", this.userClass()),
  );
}

@Directive({ selector: "[litePaginationItem]", host: { "data-slot": "pagination-item" } })
export class PaginationItem {}

/** A 32px page number; the current one gets a `line` border on `bg` and `aria-current="page"`. */
@Directive({
  selector: "[litePaginationLink]",
  host: { "data-slot": "pagination-link", "[attr.aria-current]": "isActive() ? 'page' : undefined", "[class]": "classes()" },
})
export class PaginationLink {
  readonly isActive = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex size-8 items-center justify-center rounded-md border border-transparent text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:border-line aria-[current=page]:bg-bg aria-[current=page]:text-fg",
      this.userClass(),
    ),
  );
}

@Component({
  selector: "[litePaginationNext]",
  imports: [Icon],
  host: { "[class]": "classes()" },
  template: `
    <ng-content />
    <svg [liteIcon]="chevronRightStrokeIcon"></svg>
  `,
})
export class PaginationNext {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 px-2.5", this.userClass()));
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
}

/** Previous / Next as small Ghost buttons with a chevron; pass the visible label as children. */
@Component({
  selector: "[litePaginationPrevious]",
  imports: [Icon],
  host: { "[class]": "classes()" },
  template: `
    <svg [liteIcon]="chevronLeftStrokeIcon"></svg>
    <ng-content />
  `,
})
export class PaginationPrevious {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 px-2.5", this.userClass()));
  protected readonly chevronLeftStrokeIcon = chevronLeftStrokeIcon;
}
