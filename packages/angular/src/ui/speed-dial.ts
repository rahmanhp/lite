import { Component, computed, inject, input } from "@angular/core";
import { plusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { type Content, Render } from "@/lib/render";
import { DropdownMenu, DropdownMenuPanel, DropdownMenuRow, DropdownMenuTrigger } from "./dropdown-menu";

export type SpeedDialAction = {
  label: string;
  icon: Content;
  onSelect?: () => void;
  disabled?: boolean;
};

/**
 * One round button that opens a few ways to start something. Place it in a corner with `class`
 * (`fixed right-4 bottom-4`). It is a menu, so the arrow keys and Escape work.
 */
@Component({
  selector: "[liteSpeedDial]",
  imports: [DropdownMenuPanel, DropdownMenuRow, Icon, Portal, Render],
  host: { type: "button", "data-slot": "speed-dial", "[class]": "classes()" },
  hostDirectives: [{ directive: DropdownMenu, inputs: ["open"], outputs: ["openChange"] }, DropdownMenuTrigger],
  template: `
    @if (icon()) {
      <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
    } @else {
      <svg [liteIcon]="plusStrokeIcon"></svg>
    }

    <!-- The first action is always the one next to the button. -->
    <div
      *litePortal
      liteDropdownMenuPanel
      [side]="side()"
      [align]="row() ? 'center' : 'end'"
      [alignOffset]="row() ? 0 : 6"
      [sideOffset]="12"
      loop
      [class]="
        cn(
          'group z-50 flex gap-2.5 outline-none data-[state=closed]:animate-fade-out',
          row() ? 'items-center' : 'flex-col items-end',
          side() === 'top' && 'flex-col-reverse',
          side() === 'left' && 'flex-row-reverse'
        )
      "
    >
      @for (action of actions(); track action.label; let i = $index) {
        <div
          liteDropdownMenuRow
          [disabled]="action.disabled"
          (select)="action.onSelect?.()"
          [style]="{ animationDelay: i * 35 + 'ms' }"
          class="group/action flex animate-spring-in cursor-pointer items-center gap-2.5 outline-none [animation-fill-mode:backwards] data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
        >
          <span
            [class]="
              cn(
                'rounded-md border border-line bg-bg px-2.5 py-1 text-caption font-medium whitespace-nowrap text-fg shadow-sm',
                row() && 'sr-only'
              )
            "
            >{{ action.label }}</span
          >
          <span
            aria-hidden="true"
            class="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-md outline-offset-2 transition-colors group-data-[highlighted]/action:bg-muted group-data-[highlighted]/action:outline-2 group-data-[highlighted]/action:outline-ring [&_svg]:size-5"
          >
            <ng-container *liteRender="action.icon; let text">{{ text }}</ng-container>
          </span>
        </div>
      }
    </div>
  `,
})
export class SpeedDial {
  protected readonly dropdownMenu = inject(DropdownMenu);
  readonly actions = input.required<readonly SpeedDialAction[]>();
  /** The icon of the button; it turns by 45 degrees while the actions are open. */
  readonly icon = input<Content>();
  readonly side = input<"top" | "bottom" | "left" | "right">("top");
  protected readonly row = computed(() => {
    const side = this.side();
    return side === "left" || side === "right";
  });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6 [&_svg]:transition-transform [&_svg]:duration-(--duration-spring-snappy) [&_svg]:ease-spring-snappy data-[state=open]:[&_svg]:rotate-45",
      this.userClass(),
    ),
  );
  protected readonly plusStrokeIcon = plusStrokeIcon;
  protected readonly cn = cn;
}
