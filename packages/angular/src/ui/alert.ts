import { Component, computed, Directive, input } from "@angular/core";
import { checkCircleStrokeIcon, infoStrokeIcon, warningStrokeIcon } from "@liteds/icons-angular";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";

/** Figma `Web / Alert`: Info, Success, Warning, Danger on their `-subtle` color, icon in the tone color. */
export const alertVariants = cva("flex w-full items-start gap-3 rounded-md px-4 py-3 [&>svg]:size-5 [&>svg]:shrink-0", {
  variants: {
    tone: {
      info: "bg-info-subtle [&>svg]:text-info",
      success: "bg-success-subtle [&>svg]:text-success",
      warning: "bg-warning-subtle [&>svg]:text-warning",
      danger: "bg-danger-subtle [&>svg]:text-danger",
    },
  },
  defaultVariants: { tone: "info" },
});

const ICONS = {
  info: infoStrokeIcon,
  success: checkCircleStrokeIcon,
  warning: warningStrokeIcon,
  danger: warningStrokeIcon,
} as const;

/** Danger and Warning are announced right away (`role="alert"`); Info and Success politely (`role="status"`). */
@Component({
  selector: "[liteAlert]",
  imports: [Icon, Render],
  host: {
    "data-slot": "alert",
    "[attr.role]": "ownRole() ?? (t() === 'danger' || t() === 'warning' ? 'alert' : 'status')",
    "[class]": "classes()",
  },
  template: `
    @if (icon() === undefined) {
      <svg [liteIcon]="Icon()"></svg>
    } @else {
      <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
    }
    <div class="flex min-w-0 flex-1 flex-col gap-0.5">
      <ng-content />
    </div>
    <ng-container *liteRender="action(); let text">{{ text }}</ng-container>
  `,
})
export class Alert {
  readonly tone = input<"success" | "warning" | "danger" | "info">();
  /** Replaces the tone's icon; pass `null` for none. */
  readonly icon = input<Content>();
  /** Shown at the end, such as a close IconButton. */
  readonly action = input<Content>();
  protected readonly t = computed(() => this.tone() ?? "info");
  protected readonly Icon = computed(() => ICONS[this.t()]);
  readonly ownRole = input<string>(undefined, { alias: "role" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(alertVariants({ tone: this.tone() }), this.userClass()));
}

/** Text actions under the description (Body/Small Medium, 6px above). */
@Directive({ selector: "[liteAlertActions]", host: { "data-slot": "alert-actions", "[class]": "classes()" } })
export class AlertActions {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex gap-3 pt-1.5 text-small font-medium", this.userClass()));
}

@Directive({ selector: "[liteAlertDescription]", host: { "data-slot": "alert-description", "[class]": "classes()" } })
export class AlertDescription {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-small text-fg-muted", this.userClass()));
}

@Directive({ selector: "[liteAlertTitle]", host: { "data-slot": "alert-title", "[class]": "classes()" } })
export class AlertTitle {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-small font-semibold text-fg", this.userClass()));
}
