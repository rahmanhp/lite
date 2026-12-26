import { NgTemplateOutlet } from "@angular/common";
import { booleanAttribute, Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";

/**
 * The main places of an app on a phone, within reach of the thumb. It stays at the bottom while the page scrolls under
 * it, and leaves room for the home bar of the phone.
 */
@Component({
  selector: "[liteBottomTabBar]",
  host: { "data-slot": "bottom-tab-bar", "[class]": "classes()" },
  template: `
    <ul class="mx-auto flex h-16 max-w-160 items-stretch justify-around px-2">
      <ng-content />
    </ul>
  `,
})
export class BottomTabBar {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "sticky bottom-0 z-40 w-full border-t border-line bg-material-bar pb-[env(safe-area-inset-bottom)] backdrop-blur-bar",
      this.userClass(),
    ),
  );
}

/** One place: an icon with its name under it. At most five fit. */
@Component({
  selector: "li[liteBottomTabBarItem]",
  imports: [NgTemplateOutlet, Render],
  host: { "[attr.href]": "null" },
  template: `
    <ng-template #inside>
      <span
        aria-hidden="true"
        [class]="
          cn(
            'relative flex h-7 w-14 items-center justify-center rounded-full transition-colors [&_svg]:size-5',
            active() && 'bg-primary-subtle'
          )
        "
      >
        <span [class]="cn('flex', active() && 'animate-spring-in')">
          <ng-container *liteRender="(active() && activeIcon()) || icon(); let text">{{ text }}</ng-container>
        </span>
        @if (badge() === true) {
          <span class="absolute top-0.5 right-4 size-2 rounded-full bg-danger-solid ring-2 ring-bg"></span>
        } @else if (badge()) {
          <span
            class="absolute -top-0.5 left-8 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg ring-2 ring-bg"
          >
            <ng-container *liteRender="badge(); let text">{{ text }}</ng-container>
          </span>
        }
      </span>
      <span class="max-w-full truncate">{{ label() }}</span>
      @if (badge() && badgeLabel()) {
        <span class="sr-only">, {{ badgeLabel() }}</span>
      }
    </ng-template>
    @if (href(); as href) {
      <a [href]="href" data-slot="bottom-tab-bar-item" [attr.aria-current]="active() ? 'page' : null" [class]="classes()">
        <ng-container [ngTemplateOutlet]="inside" />
      </a>
    } @else {
      <button type="button" data-slot="bottom-tab-bar-item" [attr.aria-current]="active() ? 'page' : null" [class]="classes()">
        <ng-container [ngTemplateOutlet]="inside" />
      </button>
    }
  `,
})
export class BottomTabBarItem {
  readonly label = input.required<string>();
  /** The icon: use the Stroke style. */
  readonly icon = input.required<Content>();
  /** The icon of the open place: the same one in the Solid style. */
  readonly activeIcon = input<Content>();
  readonly active = input(false, { transform: booleanAttribute });
  /** A count on the icon; `true` shows a dot only. */
  readonly badge = input<Content>();
  /** What the badge means for screen readers, such as "3 new messages". */
  readonly badgeLabel = input<string>();
  /** Makes it a link instead of a button. */
  readonly href = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md text-caption font-medium transition-colors focus-visible:-outline-offset-2",
      this.active() ? "text-link" : "text-fg-muted hover:text-fg",
      this.userClass(),
    ),
  );
  protected readonly cn = cn;

  constructor() {
    passClass("flex min-w-0 flex-1");
  }
}
