/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";

/** Figma `Web / Table`: an r8 `line` frame, a 40px `surface` header and 48px rows split by `line`. Scrolls sideways when narrow
 * (`relative` keeps screen-reader-only text inside the scroll area). */
export function Table({ className, containerClassName, ...props }: ComponentProps<"table"> & { containerClassName?: string }) {
  return (
    <div data-slot="table" className={cn("relative w-full overflow-x-auto rounded-md border border-line", containerClassName)}>
      <table className={cn("w-full border-collapse text-small text-fg", className)} {...props} />
    </div>
  );
}
export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("bg-surface", className)} {...props} />;
}
export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" {...props} />;
}
export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" className={cn("border-t border-line bg-surface font-medium", className)} {...props} />;
}
export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-line transition-colors last:border-b-0 data-[state=selected]:bg-muted [thead_&]:border-b [thead_&]:last:border-b",
        className,
      )}
      {...props}
    />
  );
}
export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn("h-10 px-4 text-left align-middle text-caption font-medium whitespace-nowrap text-fg-muted", className)}
      {...props}
    />
  );
}
export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("h-12 px-4 align-middle whitespace-nowrap", className)} {...props} />;
}
export function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("caption-bottom py-3 text-caption text-fg-muted", className)} {...props} />;
}
