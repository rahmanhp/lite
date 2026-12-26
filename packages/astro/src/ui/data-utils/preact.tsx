/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";

/** Six dots: hold it to move the row or the card. */
export function DragHandle({ className, ...props }: ComponentProps<"button"> & { "aria-label": string }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg active:cursor-grabbing",
        className,
      )}
      {...props}
    >
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-4">
        {[3.5, 8, 12.5].flatMap((y) => [5.5, 10.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.25" />))}
      </svg>
    </button>
  );
}
