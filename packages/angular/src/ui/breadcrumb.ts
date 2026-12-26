import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, Directive, input } from "@angular/core";
import { chevronRightStrokeIcon, dotsThreeHorizontalStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { useFilled } from "@/lib/render";

/** Figma `Web / Breadcrumb`: Full or Collapsed; give it an `aria-label` such as "Breadcrumb". */
@Directive({ selector: "[liteBreadcrumb]", host: { "data-slot": "breadcrumb" } })
export class Breadcrumb {}

/** Collapsed middle levels; label it (for example "More pages") or wrap it in a menu trigger. */
@Component({
  selector: "[liteBreadcrumbEllipsis]",
  imports: [Icon],
  host: { "data-slot": "breadcrumb-ellipsis", "[class]": "classes()" },
  template: ` <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg> `,
})
export class BreadcrumbEllipsis {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex items-center [&_svg]:size-4", this.userClass()));
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
}

@Directive({ selector: "[liteBreadcrumbItem]", host: { "data-slot": "breadcrumb-item", "[class]": "classes()" } })
export class BreadcrumbItem {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("inline-flex items-center gap-1.5", this.userClass()));
}

@Directive({ selector: "[liteBreadcrumbLink]", host: { "data-slot": "breadcrumb-link", "[class]": "classes()" } })
export class BreadcrumbLink {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("rounded-sm transition-colors hover:text-fg", this.userClass()));
}

@Directive({ selector: "[liteBreadcrumbList]", host: { "data-slot": "breadcrumb-list", "[class]": "classes()" } })
export class BreadcrumbList {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-wrap items-center gap-1.5 text-small text-fg-muted", this.userClass()));
}

/** The current page: `fg`, semibold, `aria-current="page"`. */
@Directive({ selector: "[liteBreadcrumbPage]", host: { "data-slot": "breadcrumb-page", "aria-current": "page", "[class]": "classes()" } })
export class BreadcrumbPage {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("font-semibold text-fg", this.userClass()));
}

@Component({
  selector: "[liteBreadcrumbSeparator]",
  imports: [Icon, NgTemplateOutlet],
  host: { role: "presentation", "aria-hidden": "true", "[class]": "classes()" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (filled(children)) {
      <ng-container [ngTemplateOutlet]="children" />
    } @else {
      <svg [liteIcon]="chevronRightStrokeIcon"></svg>
    }
  `,
})
export class BreadcrumbSeparator {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-fg-subtle [&_svg]:size-3.5", this.userClass()));
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
  protected readonly filled = useFilled();
}
