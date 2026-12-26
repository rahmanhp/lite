/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";

/** Figma `Web / Textarea`: 3 or 5 rows, the Input states, padding 8/12. */
export function Textarea({ className, rows = 3, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      rows={rows}
      className={cn(
        "flex w-full min-w-0 resize-y rounded-md border border-line bg-bg px-3 py-2 text-small text-fg transition-colors placeholder:text-fg-subtle hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none aria-invalid:border-danger aria-invalid:focus-visible:ring-danger disabled:cursor-not-allowed disabled:border-line disabled:bg-muted disabled:text-fg-subtle",
        className,
      )}
      {...props}
    />
  );
}
