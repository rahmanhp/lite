import { booleanAttribute, Component, computed, forwardRef, input, model, signal } from "@angular/core";
import { checkStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { watch } from "@/lib/reactive";
import { CommandEmpty, CommandItem, CommandList, CommandRoot, CommandSearch, defaultFilter } from "./command";
import { menuPanel } from "./overlay-styles";
import { Popover, PopoverAnchor, PopoverPanel } from "./popover";

export type ComboboxOption = { value: string; label: string };

function onInteractOutside(event: Event) {
  if ((event.target as Element | null)?.closest("[data-slot=combobox]")) event.preventDefault();
}

/**
 * Figma `Web / Combobox`: a 36px search field that filters a Material/Overlay list as you type (Closed, Open,
 * No results). The chosen option shows a check; picking one fills the field with its label.
 */
@Component({
  selector: "[liteCombobox]",
  imports: [CommandEmpty, CommandItem, CommandList, CommandSearch, Icon, Popover, PopoverAnchor, PopoverPanel, Portal],
  providers: [{ provide: CommandRoot, useExisting: forwardRef(() => Combobox) }],
  host: {
    "[attr.aria-label]": "null",
    "[attr.aria-labelledby]": "null",
    "[attr.placeholder]": "null",
    "data-slot": "combobox",
    "[class]": "classes()",
    "(keydown)": "open() ? onKeydown($event) : null",
  },
  template: `
    <ng-container litePopover [(open)]="open">
      <div
        litePopoverAnchor
        [class]="
          cn(
            'flex h-9 items-center gap-2 rounded-md border border-line bg-bg px-3 transition-colors hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link',
            disabled() && 'pointer-events-none bg-muted'
          )
        "
      >
        <svg [liteIcon]="magnifyingStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>
        <input
          liteCommandSearch
          [expanded]="open()"
          [attr.aria-label]="ariaLabelledby() ? null : ariaLabel()"
          [attr.aria-labelledby]="ariaLabelledby()"
          [attr.placeholder]="placeholder()"
          [disabled]="disabled()"
          class="h-full w-full min-w-0 bg-transparent text-small text-fg outline-none placeholder:text-fg-subtle disabled:text-fg-subtle"
          (valueChange)="open.set(true)"
          (focus)="open.set(true)"
          (keydown.escape)="open.set(false)"
        />
      </div>

      <div
        *litePortal
        litePopoverPanel
        [sideOffset]="4"
        align="start"
        role="presentation"
        [class]="cn(menuPanel, 'w-(--radix-popover-trigger-width) min-w-0')"
        (openAutoFocus)="$event.preventDefault()"
        (closeAutoFocus)="$event.preventDefault()"
        (interactOutside)="onInteractOutside($event)"
      >
        <div liteCommandList [label]="ariaLabel() ?? ''" class="max-h-60 p-0">
          <div liteCommandEmpty class="px-2 py-6">{{ emptyText() }}</div>
          @for (option of choices(); track option.value) {
            <div liteCommandItem [value]="option.label" class="justify-between" (selected)="choose(option)">
              {{ option.label }}
              @if (option.value === value()) {
                <svg [liteIcon]="checkStrokeIcon" class="text-fg!"></svg>
              }
            </div>
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class Combobox extends CommandRoot {
  readonly choices = input.required<ComboboxOption[]>({ alias: "options" });
  readonly value = model("");
  /** Accessible name of the search field (use a visible Label with `id` and `aria-labelledby` when you can). */
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  readonly placeholder = input<string>();
  /** Shown when nothing matches. */
  readonly emptyText = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly selected = computed(() => this.choices().find((option) => option.value === this.value()));
  protected readonly open = signal(false);
  protected accepts(text: string, search: string) {
    return defaultFilter(text, search);
  }
  /** Opening the list again shows every option, not only the chosen one. */
  protected showsAll() {
    return this.query() === this.selected()?.label;
  }
  protected choose(option: ComboboxOption) {
    this.value.set(option.value);
    this.query.set(option.label);
    this.open.set(false);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full", this.userClass()));
  protected readonly cn = cn;
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly menuPanel = menuPanel;
  protected readonly onInteractOutside = onInteractOutside;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  constructor() {
    super();
    watch(
      () => this.selected()?.label,
      (label) => this.query.set(label ?? ""),
      true,
    );
  }
}
