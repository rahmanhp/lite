/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";

/** Figma `Web / Empty State`: First use or No results; icon, title, description and one action, centered. */
export function EmptyState({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-line px-6 py-10 text-center [&>[data-slot=button]]:mt-1",
        className,
      )}
      {...props}
    />
  );
}
export function EmptyStateIcon({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-icon"
      aria-hidden="true"
      className={cn("flex size-12 items-center justify-center rounded-full bg-muted text-fg-muted [&_svg]:size-6", className)}
      {...props}
    />
  );
}
export function EmptyStateTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 data-slot="empty-state-title" className={cn("text-h5 text-fg", className)} {...props} />;
}
export function EmptyStateDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="empty-state-description" className={cn("max-w-70 text-small text-fg-muted", className)} {...props} />;
}
