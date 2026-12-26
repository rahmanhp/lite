import { Component, Directive, computed, forwardRef, inject, input, model } from "@angular/core";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { type Content, Render } from "@/lib/render";

/** Figma `Web / Input`: sm 32, md 36, lg 44; Hover `line-strong`, Focus `link`, Error `danger`, Disabled `muted`. */
export const inputVariants = cva(
  "flex w-full min-w-0 rounded-md border border-line bg-bg text-fg transition-colors placeholder:text-fg-subtle hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none aria-invalid:border-danger aria-invalid:focus-visible:ring-danger disabled:cursor-not-allowed disabled:border-line disabled:bg-muted disabled:text-fg-subtle",
  {
    variants: {
      size: {
        sm: "h-8 px-2.5 text-small",
        md: "h-9 px-3 text-small",
        lg: "h-11 px-3.5 text-body",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const ICON_PAD = { sm: "pl-8.5", md: "pl-9", lg: "pl-9.5" } as const;

const ICON_POS = { sm: "left-2.5", md: "left-3", lg: "left-3.5" } as const;

type Size = "sm" | "md" | "lg";

/** On an `<input>`. `[(value)]` follows what people type; the forms of Angular work on it too. */
@Directive({
  selector: "input[liteInput]",
  host: {
    "data-slot": "input",
    "[attr.type]": "type()",
    "[value]": "value() ?? ''",
    "(input)": "value.set($any($event.target).value)",
    "[class]": "classes()",
  },
})
export class Input {
  private readonly group = inject(
    forwardRef(() => InputGroup),
    { optional: true },
  );
  readonly type = input("text");
  readonly size = input<Size>();
  readonly value = model<string | number | null>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(inputVariants({ size: this.size() }), this.group && ICON_PAD[this.size() ?? "md"], this.userClass()),
  );
}

/** Puts a 16px icon in the field, before the value (decorative): `<div liteInputGroup [leadingIcon]="…"><input liteInput /></div>`. */
@Component({
  selector: "[liteInputGroup]",
  imports: [Render],
  host: { "data-slot": "input-group", "[class]": "classes()" },
  template: `
    <span aria-hidden="true" [class]="iconClass()">
      <ng-container *liteRender="leadingIcon(); let text">{{ text }}</ng-container>
    </span>
    <ng-content />
  `,
})
export class InputGroup {
  readonly leadingIcon = input.required<Content>();
  /** The size of the Input in it. */
  readonly size = input<Size>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative flex w-full", this.userClass()));
  protected readonly iconClass = computed(() =>
    cn("pointer-events-none absolute top-1/2 flex -translate-y-1/2 text-fg-muted [&_svg]:size-4", ICON_POS[this.size() ?? "md"]),
  );
}
