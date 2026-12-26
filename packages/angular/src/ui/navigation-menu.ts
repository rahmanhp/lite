import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from "@angular/core";
import { chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Overlay, tabbable } from "@/lib/overlay";
import { elementOf, hostElement } from "@/lib/reactive";
import { floatingPanel } from "./overlay-styles";

const itemClass =
  "inline-flex h-9 cursor-pointer items-center gap-1 rounded-md px-3 text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:text-fg data-[state=open]:text-fg";

/** Figma `Web / Navigation Menu`: 36px top-level items; menus open in a Material/Overlay panel below. */
@Component({
  selector: "[liteNavigationMenu]",
  host: {
    "data-slot": "navigation-menu",
    "(pointerleave)": "$event.pointerType === 'mouse' ? later(null, 150) : null",
    "(pointerenter)": "stay()",
    "(focusout)": "onFocusOut($event)",
    "(keydown)": "onKeyDown($event)",
    "(document:pointerdown)": "onPress($event)",
    "[class]": "classes()",
  },
  template: `
    <div style="position: relative"><ng-content /></div>
    <div class="absolute top-full left-0 z-50 pt-2" (pointerenter)="stay()" [hidden]="live() && !current()">
      @if (live()) {
        <div #viewport [attr.data-state]="current() ? 'open' : 'closed'" [class]="panel"></div>
      }
    </div>
  `,
})
export class NavigationMenu {
  private readonly element = hostElement();
  /** The item whose menu is open. */
  readonly current = signal<NavigationMenuItem | null>(null);
  /** The panel is there once the page runs. */
  protected readonly live = signal(false);
  private readonly viewportRef = viewChild<unknown, ElementRef<HTMLElement>>("viewport", { read: ElementRef });
  readonly viewport = elementOf(this.viewportRef);
  private timer?: ReturnType<typeof setTimeout>;
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative flex", this.userClass()));
  protected readonly panel = cn(
    floatingPanel,
    "h-(--radix-navigation-menu-viewport-height) w-(--radix-navigation-menu-viewport-width) overflow-hidden transition-[width,height]",
  );

  constructor() {
    afterNextRender(() => this.live.set(true));
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }
  show(item: NavigationMenuItem | null) {
    clearTimeout(this.timer);
    this.current.set(item);
  }
  later(item: NavigationMenuItem | null, wait: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.current.set(item), wait);
  }
  stay() {
    clearTimeout(this.timer);
  }
  protected onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;
    if (next && !this.element.contains(next)) this.show(null);
  }
  protected onPress(event: PointerEvent) {
    if (this.current() && !this.element.contains(event.target as Node)) this.show(null);
  }
  protected onKeyDown(event: KeyboardEvent) {
    const open = this.current();
    if (event.key === "Escape" && open) {
      open.trigger()?.focus();
      return this.show(null);
    }
    if (this.viewport()?.contains(event.target as Node)) return;
    if (event.key === "ArrowDown" && open) {
      const viewport = this.viewport();
      if (viewport) tabbable(viewport)[0]?.focus();
      return event.preventDefault();
    }
    const items = [...this.element.querySelectorAll<HTMLElement>("[data-lite-navigation]")];
    const at = items.indexOf((event.target as HTMLElement).closest<HTMLElement>("[data-lite-navigation]")!);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: items.length - 1 }[event.key];
    if (at < 0 || next === undefined) return;
    event.preventDefault();
    items[next]?.focus();
  }
}

@Directive({ selector: "[liteNavigationMenuList]", host: { "data-slot": "navigation-menu-list", "[class]": "classes()" } })
export class NavigationMenuList {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex items-center gap-1", this.userClass()));
}

/** One item: a link, or a trigger with its menu, `<div *litePortal liteNavigationMenuContent>`. */
@Directive({ selector: "[liteNavigationMenuItem]", providers: [{ provide: Overlay, useExisting: forwardRef(() => NavigationMenuItem) }] })
export class NavigationMenuItem extends Overlay {
  readonly menu = inject(NavigationMenu);
  override readonly name = "navigation-menu";
  override readonly floating = false;
  override readonly container = () => this.menu.viewport();
  constructor() {
    super();
    effect(() => this.open.set(this.menu.current() === this));
  }
}

@Component({
  selector: "[liteNavigationMenuTrigger]",
  imports: [Icon],
  host: {
    type: "button",
    "data-slot": "navigation-menu-trigger",
    "data-lite-navigation": "",
    "[attr.aria-expanded]": "item.open()",
    "[attr.aria-controls]": "item.open() ? item.id : null",
    "[attr.data-state]": "item.state()",
    "(pointerenter)": "onEnter($event)",
    "(pointerleave)": "$event.pointerType === 'mouse' ? item.menu.later(null, 150) : null",
    "(click)": "onClick()",
    "[class]": "classes()",
  },
  template: `
    <ng-content />
    <svg [liteIcon]="chevronIcon" class="size-3.5 transition-transform group-data-[state=open]:rotate-180"></svg>
  `,
})
export class NavigationMenuTrigger {
  protected readonly item = inject(NavigationMenuItem);
  private openedAt = 0;
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(itemClass, "group", this.userClass()));
  protected readonly chevronIcon = chevronDownStrokeIcon;
  constructor() {
    this.item.trigger.set(hostElement());
  }
  protected onEnter(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    if (this.item.open()) return this.item.menu.stay();
    // From one open menu to the next there is no wait.
    this.item.menu.later(this.item, this.item.menu.current() ? 0 : 200);
    this.openedAt = event.timeStamp;
  }
  protected onClick() {
    // A click right after the pointer opened it would close it again.
    if (this.item.open() && performance.now() - this.openedAt < 500) return;
    this.item.menu.show(this.item.open() ? null : this.item);
  }
}

@Directive({
  selector: "[liteNavigationMenuContent]",
  host: {
    "data-slot": "navigation-menu-content",
    "[attr.id]": "item.id",
    "[attr.data-state]": "item.state()",
    "(click)": "onClick($event)",
    "[class]": "classes()",
  },
})
export class NavigationMenuContent {
  protected readonly item = inject(NavigationMenuItem);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-max p-2", this.userClass()));
  constructor() {
    const element = hostElement();
    const destroyRef = inject(DestroyRef);
    // The panel takes the size of the menu in it.
    afterNextRender(() => {
      const observer = new ResizeObserver(() => {
        const { style } = this.item.menu.viewport() ?? {};
        style?.setProperty("--radix-navigation-menu-viewport-width", `${element.offsetWidth}px`);
        style?.setProperty("--radix-navigation-menu-viewport-height", `${element.offsetHeight}px`);
      });
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
  protected onClick(event: MouseEvent) {
    if ((event.target as Element).closest("a")) this.item.menu.show(null);
  }
}

/** A top-level link (set `active` for the current section) or, inside content, a card link. */
@Directive({
  selector: "[liteNavigationMenuLink]",
  host: {
    "data-slot": "navigation-menu-link",
    "data-lite-navigation": "",
    "(click)": "menu?.show(null)",
    "[attr.data-active]": "active() ? '' : null",
    "[attr.aria-current]": "active() ? 'page' : null",
    "[class]": "classes()",
  },
})
export class NavigationMenuLink {
  protected readonly menu = inject(NavigationMenu, { optional: true });
  readonly active = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(itemClass, "data-[active]:text-fg", this.userClass()));
}

/** A link inside an open menu: title and a muted description. */
@Component({
  selector: "[liteNavigationMenuCard]",
  host: { "[attr.title]": "null", "[class]": "classes()" },
  template: `
    <span class="text-small font-semibold text-fg">{{ title() }}</span>
    @if (description()) {
      <span class="text-caption text-fg-muted">{{ description() }}</span>
    }
  `,
})
export class NavigationMenuCard {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-56 flex-col gap-0.5 rounded-sm p-3 transition-colors hover:bg-muted", this.userClass()),
  );
}
