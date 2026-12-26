import { Component, computed, inject, input, model } from "@angular/core";
import { checkStrokeIcon, chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { MenuRadioGroup, MenuRadioItem } from "@/lib/menu";
import { Portal } from "@/lib/overlay";
import { DropdownMenu, DropdownMenuPanel, DropdownMenuTrigger } from "./dropdown-menu";
import { menuItemDisabled, menuPanel } from "./overlay-styles";

export type Model = {
  id: string;
  name: string;
  /** One short line on what the model is good at. */
  description?: string;
  /** A model outside the plan: shown, but it cannot be chosen. Say why in `description`. */
  disabled?: boolean;
};

const LABELS = { model: "Model" };

/**
 * Figma `Web / Model Picker`: a 32px ghost trigger with the model in use, and a 280px menu where each option has a
 * name and a line on what it is good at. A single choice list: arrows move, Enter chooses, Escape closes.
 */
@Component({
  selector: "button[liteModelPicker]",
  imports: [DropdownMenuPanel, Icon, MenuRadioGroup, MenuRadioItem, Portal],
  host: {
    type: "button",
    "data-slot": "model-picker",
    "[attr.aria-label]": "l().model + (current() ? ', ' + current()!.name : '')",
    "[class]": "classes()",
  },
  hostDirectives: [DropdownMenu, DropdownMenuTrigger],
  template: `
    @let current = this.current();
    <span class="truncate">{{ current?.name ?? l().model }}</span>
    <svg [liteIcon]="chevronDownStrokeIcon" class="size-3.5 shrink-0 text-fg-muted"></svg>

    <div
      *litePortal
      liteDropdownMenuPanel
      data-slot="model-picker-menu"
      align="start"
      [sideOffset]="8"
      [collisionPadding]="16"
      [class]="cn(menuPanel, 'w-70 rounded-lg p-2')"
    >
      <div liteMenuRadioGroup [value]="value()" (valueChange)="value.set($any($event))" [aria-label]="l().model">
        @for (model of models(); track model.id) {
          <div
            liteMenuRadioItem
            [value]="model.id"
            [disabled]="model.disabled"
            [textValue]="model.name"
            [class]="
              cn(
                'mb-0.5 flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 outline-none select-none last:mb-0 data-[highlighted]:bg-muted data-[state=checked]:bg-muted',
                menuItemDisabled
              )
            "
          >
            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="text-small font-medium text-fg">{{ model.name }}</span>
              @if (model.description) {
                <span class="text-caption text-fg-muted">{{ model.description }}</span>
              }
            </span>
            @if (model.id === value()) {
              <span><svg [liteIcon]="checkStrokeIcon" class="size-4 text-link"></svg></span>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class ModelPicker {
  protected readonly dropdownMenu = inject(DropdownMenu);
  readonly models = input.required<Model[]>();
  /** Id of the model in use. */
  readonly value = model.required<string>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly current = computed(() => this.models().find((model) => model.id === this.value()));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex h-8 min-w-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-small font-medium text-fg transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-muted",
      this.userClass(),
    ),
  );
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  protected readonly cn = cn;
  protected readonly menuPanel = menuPanel;
  protected readonly menuItemDisabled = menuItemDisabled;
  protected readonly checkStrokeIcon = checkStrokeIcon;
}
