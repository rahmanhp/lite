import type { ComponentType, ReactNode, SVGProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Small drawing parts for the component tiles. A tile preview is a picture: it sits in an `inert`, `aria-hidden`
 * box, so these are plain elements styled with Lite tokens, with no state and no client JavaScript.
 */

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** A floating surface in a tile: a card, dialog, menu or sheet drawn small. */
export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-md border border-line bg-bg shadow-md", className)}>{children}</div>;
}

/** Tiny text (8px) for content inside a drawn surface. */
export function Tiny({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("block truncate text-caption-xs text-fg", className)}>{children}</span>;
}

/** A field box: an input, picker or search field drawn small. */
export function FieldBox({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <span className={cn("flex h-6 w-full items-center gap-1 rounded-sm border border-line bg-bg px-2 text-caption-xs text-fg-subtle", className)}>
      {children}
    </span>
  );
}

/** A switch track with its thumb, on or off. */
export function Track({ on = false, className, thumb }: { on?: boolean; className?: string; thumb?: string }) {
  return (
    <span className={cn("flex h-5 w-9 shrink-0 items-center rounded-full p-0.5", on ? "justify-end bg-primary" : "bg-muted", className)}>
      <span className={cn("size-4 rounded-full bg-bg shadow-sm", thumb)} />
    </span>
  );
}

/** A slider: filled part, thumb and the rest of the track. */
export function Range({ value = 50, className, thumb = "size-3 rounded-full border border-line bg-bg shadow-sm" }: { value?: number; className?: string; thumb?: string }) {
  return (
    <span className={cn("relative flex h-1 w-full items-center rounded-full bg-muted", className)}>
      <span className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
      <span className={cn("absolute -translate-x-1/2", thumb)} style={{ left: `${value}%` }} />
    </span>
  );
}

/** A row in a drawn menu or list, with an optional icon and trailing text. */
export function Row({
  icon: RowIcon,
  label,
  trail,
  className,
}: {
  icon?: Icon;
  label: string;
  trail?: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("flex h-5 items-center gap-1.5 px-2 text-caption-xs text-fg", className)}>
      {RowIcon && <RowIcon aria-hidden="true" className="size-2.5 shrink-0" />}
      <span className="flex-1 truncate">{label}</span>
      {trail && <span className="shrink-0 text-fg-muted">{trail}</span>}
    </span>
  );
}

/** A segmented row of labels with the first (or `active`) one selected. */
export function Segments({
  items,
  active = 0,
  className,
  item,
  selected = "bg-bg text-fg shadow-sm",
}: {
  items: readonly string[];
  active?: number;
  className?: string;
  item?: string;
  selected?: string;
}) {
  return (
    <span className={cn("flex rounded-md bg-muted p-0.5", className)}>
      {items.map((label, i) => (
        <span key={label} className={cn("flex-1 rounded-sm px-2 py-0.5 text-center text-caption-xs text-fg-muted", item, i === active && selected)}>
          {label}
        </span>
      ))}
    </span>
  );
}
