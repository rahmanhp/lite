import { booleanAttribute, Component, computed, input, model } from "@angular/core";
import { chevronDownStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";

const LABELS = { more: "More options" };

const WIDTHS = { sm: "w-8", md: "w-9", lg: "w-11" } as const;

/** The usual action in one press, and other ways to do it in a menu next to it. */
@Component({
  selector: "[liteSplitButton]",
  imports: [Attrs, Button, DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, Icon, Portal, Render],
  host: { "data-slot": "split-button", "[class]": "classes()" },
  template: `
    <button
      liteButton
      [variant]="variant()"
      [size]="size()"
      [attr.disabled]="disabled() || loading() ? '' : null"
      [loading]="loading()"
      class="rounded-r-none focus-visible:z-10"
      [liteAttrs]="this"
    >
      <ng-content />
    </button>
    <ng-container liteDropdownMenu [(open)]="open">
      <button
        liteDropdownMenuTrigger
        liteButton
        [variant]="variant()"
        [size]="size()"
        [attr.disabled]="disabled() || loading() ? '' : null"
        [aria-label]="l().more"
        [class]="
          cn(
            'group/more rounded-l-none border-l px-0 focus-visible:z-10',
            variant() !== 'secondary' && 'border-l-primary-fg/30',
            variant() === 'secondary' && 'border-l-0 data-[state=open]:bg-muted',
            WIDTHS[size() ?? 'md']
          )
        "
      >
        <svg
          [liteIcon]="chevronDownStrokeIcon"
          class="transition-transform duration-(--duration-slow) group-data-[state=open]/more:rotate-180"
        ></svg>
      </button>
      <div *litePortal liteDropdownMenuContent [collisionPadding]="8" [align]="align()">
        <ng-container *liteRender="menu(); let text">{{ text }}</ng-container>
      </div>
    </ng-container>
  `,
})
export class SplitButton extends InnerAttrs {
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows a turning ring in place of the label and takes no clicks, while the action runs. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly size = input<"sm" | "md" | "lg">();
  readonly variant = input<"primary" | "secondary" | "danger">("primary");
  /** The other ways to do it: Dropdown Menu items. */
  readonly menu = input<Content>();
  /** Which side of the button the menu lines up with. */
  readonly align = input<"center" | "end" | "start">("end");
  /** Whether the menu is open: `[(open)]` follows it. */
  readonly open = model(false);
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("inline-flex", this.userClass()));
  protected readonly cn = cn;
  protected readonly WIDTHS = WIDTHS;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
}
