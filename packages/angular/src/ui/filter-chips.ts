import { booleanAttribute, Component, computed, inject, input, model } from "@angular/core";
import { checkStrokeIcon, chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { MenuCheckboxItem } from "@/lib/menu";
import { Portal } from "@/lib/overlay";
import { type Content, Render } from "@/lib/render";
import { DropdownMenu, DropdownMenuPanel, DropdownMenuTrigger } from "./dropdown-menu";
import { menuItem, menuItemDisabled, menuPanel } from "./overlay-styles";

const LABELS = { clear: "Clear all" };

const chip = (on: boolean) =>
  cn(
    "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border px-3 text-small font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    on ? "border-link bg-primary-subtle text-link" : "border-line bg-bg text-fg hover:bg-muted",
  );

/** One filter that is on or off. The check slides in, so on and off differ by more than color. */
@Component({
  selector: "[liteFilterChip]",
  imports: [Icon, Render],
  host: {
    type: "button",
    "data-slot": "filter-chip",
    "[attr.aria-pressed]": "pressed()",
    "(click)": "onButtonClick($event)",
    "[class]": "classes()",
  },
  template: `
    <span
      aria-hidden="true"
      [class]="
        cn(
          'flex overflow-hidden transition-[width,margin] duration-(--duration-spring-snappy) ease-spring-snappy',
          pressed() || icon() ? 'mr-1.5 -ml-0.5 w-4' : 'w-0'
        )
      "
    >
      @if (pressed()) {
        <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in"></svg>
      } @else {
        <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
      }
    </span>
    <ng-content />
    @if (count() !== undefined) {
      <span [class]="cn('ml-1.5 font-regular tabular-nums', !pressed() && 'text-fg-muted')">{{ count() }}</span>
    }
  `,
})
export class FilterChip {
  readonly pressed = model(false);
  readonly defaultPressed = input(false, { transform: booleanAttribute });
  /** How many results the filter gives. */
  readonly count = input<number>();
  /** Shown while the chip is off; the check takes its place. */
  readonly icon = input<Content>();
  protected onButtonClick(event: MouseEvent) {
    if (!event.defaultPrevented) this.pressed.set(!this.pressed());
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(chip(this.pressed()), this.userClass()));
  protected readonly cn = cn;
  protected readonly checkStrokeIcon = checkStrokeIcon;
}

/** One filter with several values in a menu. The chip shows the value, or how many are on. */
@Component({
  selector: "button[liteFilterChipMenu]",
  imports: [DropdownMenuPanel, Icon, MenuCheckboxItem, Portal],
  host: { "data-slot": "filter-chip-menu", "[class]": "classes()" },
  hostDirectives: [DropdownMenu, DropdownMenuTrigger],
  template: `
    {{ label() }}
    @if (on().length > 0) {
      <span class="max-w-40 truncate font-regular">{{ on().length === 1 ? on()[0].label : on().length }}</span>
    }
    <svg [liteIcon]="chevronDownStrokeIcon" class="size-3.5!"></svg>

    <div *litePortal liteDropdownMenuPanel align="start" [sideOffset]="4" [collisionPadding]="16" [class]="menuPanel">
      <!-- The menu stays open, so people can choose more than one. -->
      @for (option of options(); track option.value) {
        <div
          liteMenuCheckboxItem
          [checked]="checked().includes(option.value)"
          (select)="$event.preventDefault()"
          (checkedChange)="checked.set(options() .map((other) => other.value) .filter((other) => (other === option.value ? $event === true : checked().includes(other))))"
          [class]="cn(menuItem, menuItemDisabled, 'pr-8')"
        >
          {{ option.label }}
          @if (checked().includes(option.value)) {
            <span class="absolute right-2 flex"><svg [liteIcon]="checkStrokeIcon" class="text-fg!"></svg></span>
          }
        </div>
      }
    </div>
  `,
})
export class FilterChipMenu {
  protected readonly dropdownMenu = inject(DropdownMenu);
  /** What the values are, such as "Status". */
  readonly label = input.required<string>();
  readonly options = input.required<{ value: string; label: string }[]>();
  readonly checked = model<string[]>([]);
  protected readonly on = computed(() => this.options().filter((option) => this.checked().includes(option.value)));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(chip(this.on().length > 0), "gap-1.5 pr-2.5 data-[state=open]:border-link", this.userClass()),
  );
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  protected readonly menuPanel = menuPanel;
  protected readonly cn = cn;
  protected readonly menuItem = menuItem;
  protected readonly menuItemDisabled = menuItemDisabled;
  protected readonly checkStrokeIcon = checkStrokeIcon;
}

/** A row of filters over a list. Each chip is on or off, or opens a menu with several values. */
@Component({
  selector: "[liteFilterChips]",
  host: { role: "group", "data-slot": "filter-chips", "[class]": "classes()" },
  template: `
    <ng-content />
    @if (onClear()) {
      <button
        type="button"
        (click)="onClear()?.()"
        class="h-8 shrink-0 animate-fade-in cursor-pointer rounded-full px-2 text-small font-medium text-link hover:underline"
      >
        {{ l().clear }}
      </button>
    }
  `,
})
export class FilterChips {
  /** Shows Clear all when set. Set it only while a filter is on. */
  readonly onClear = input<(() => void) | undefined>();
  /** Keep the chips in one row that scrolls sideways, as on a phone. */
  readonly scroll = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-full items-center gap-2",
      // Room for the focus ring, which a scrolling box would cut off.
      this.scroll() ? "-m-1 overflow-x-auto p-1 [scrollbar-width:none]" : "flex-wrap",
      this.userClass(),
    ),
  );
}
