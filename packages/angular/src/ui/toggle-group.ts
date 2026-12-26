import { Directive, booleanAttribute, computed, inject, input, model } from "@angular/core";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { formControl } from "@/lib/form";
import { Roving, rovingIndex } from "@/lib/roving";

/**
 * Figma `Web / Toggle Group`: a segmented control on `muted`, the selected option on `bg` with shadow sm.
 * sm 32, md 36, lg 44, 3px inset. Radius uses the nearest Lite tokens (lg outside, md inside).
 */
const toggleGroupVariants = cva("inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.75", {
  variants: { size: { sm: "h-8", md: "h-9", lg: "h-11" } },
  defaultVariants: { size: "md" },
});

const toggleGroupItemVariants = cva(
  "inline-flex h-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap text-fg-muted transition-colors hover:text-fg disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-bg data-[state=on]:text-fg data-[state=on]:shadow-sm [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: { size: { sm: "px-2 text-small", md: "px-3 text-small", lg: "px-4 text-body" } },
    defaultVariants: { size: "md" },
  },
);

type Size = VariantProps<typeof toggleGroupVariants>["size"];

@Directive({
  selector: "[liteToggleGroup]",
  host: { role: "group", "data-slot": "toggle-group", "data-lite-roving-group": "", "[class]": "classes()" },
})
export class ToggleGroup extends Roving {
  /** One option on, or several. */
  readonly type = input<"single" | "multiple">("single");
  /** The option that is on, or a list of them with `type="multiple"`. */
  readonly value = model<string | string[]>("");
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Every arrow key moves, unless a direction is given. */
  override readonly orientation = input<"horizontal" | "vertical" | undefined>(undefined);
  readonly size = input<Size>("md");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(toggleGroupVariants({ size: this.size() }), this.userClass()));
  readonly isDisabled = formControl(this.value, this.disabled);

  isOn(item: string) {
    const value = this.value();
    return Array.isArray(value) ? value.includes(item) : value === item;
  }
  toggle(item: string) {
    const on = this.isOn(item);
    const value = this.value();
    if (this.type() === "single") this.value.set(on ? "" : item);
    else {
      const list = Array.isArray(value) ? value : value ? [value] : [];
      this.value.set(on ? list.filter((other) => other !== item) : [...list, item]);
    }
  }
}

@Directive({
  selector: "[liteToggleGroupItem]",
  host: {
    type: "button",
    "data-slot": "toggle-group-item",
    "data-lite-roving": "",
    "[class]": "classes()",
    "[attr.role]": "group.type() === 'single' ? 'radio' : null",
    "[attr.aria-checked]": "group.type() === 'single' ? on() : null",
    "[attr.aria-pressed]": "group.type() === 'single' ? null : on()",
    "[attr.tabindex]": "tabindex()",
    "[attr.data-state]": "on() ? 'on' : 'off'",
    "[attr.data-disabled]": "isDisabled() ? '' : null",
    "[attr.disabled]": "isDisabled() ? '' : null",
    "(click)": "group.toggle(value())",
  },
})
export class ToggleGroupItem {
  protected readonly group = inject(ToggleGroup);
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(toggleGroupItemVariants({ size: this.group.size() }), this.userClass()));
  protected readonly on = computed(() => this.group.isOn(this.value()));
  protected readonly isDisabled = computed(() => this.disabled() || this.group.isDisabled());
  protected readonly tabindex = rovingIndex(
    this.group,
    this.on,
    computed(() => this.group.value().length > 0),
  );
}
