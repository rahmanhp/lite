import { Directive, computed, input, model, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";

/** Figma `Web / Textarea`: 3 or 5 rows, the Input states, padding 8/12. */
@Directive({
  selector: "textarea[liteTextarea]",
  host: {
    "data-slot": "textarea",
    "[attr.rows]": "rows()",
    "[value]": "value() ?? ''",
    "(input)": "value.set($any($event.target).value)",
    "[class]": "classes()",
  },
})
export class Textarea {
  readonly rows = input(3, { transform: numberAttribute });
  readonly value = model<string | null>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-full min-w-0 resize-y rounded-md border border-line bg-bg px-3 py-2 text-small text-fg transition-colors placeholder:text-fg-subtle hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none aria-invalid:border-danger aria-invalid:focus-visible:ring-danger disabled:cursor-not-allowed disabled:border-line disabled:bg-muted disabled:text-fg-subtle",
      this.userClass(),
    ),
  );
}
