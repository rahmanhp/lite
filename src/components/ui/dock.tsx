"use client";

import { Slot } from "radix-ui";
import { useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type DockProps = ComponentProps<"nav"> & {
  /** Names the dock for screen readers. */
  "aria-label": string;
  /** How much the item under the mouse grows: 1 turns it off. */
  magnify?: number;
};

/** How far from the mouse, in item widths, the items still grow. */
const REACH = 2.5;

/**
 * A row of big icons at the bottom of an app. The icon under the mouse grows, and its neighbors a little less. It stays
 * still on touch screens and with reduced motion.
 */
export function Dock({ magnify = 1.4, className, children, onPointerEnter, onPointerMove, onPointerLeave, ...props }: DockProps) {
  // The centers of the items at rest: measured once, because the items move while they grow.
  const centers = useRef<{ item: HTMLElement; x: number; width: number }[]>([]);
  const rest = () => {
    centers.current.forEach(({ item }) => item.style.removeProperty("--dock-scale"));
    centers.current = [];
  };
  return (
    <nav
      data-slot="dock"
      className={cn("w-fit max-w-full rounded-xl border border-line bg-bg p-2 shadow-md", className)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (magnify <= 1 || event.pointerType !== "mouse" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
        centers.current = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-slot=dock-item]")].map((item) => {
          const box = item.getBoundingClientRect();
          return { item, x: box.left + box.width / 2, width: box.width };
        });
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        for (const { item, x, width } of centers.current) {
          const far = Math.min(1, Math.abs(event.clientX - x) / (width * REACH));
          item.style.setProperty("--dock-scale", String(1 + (magnify - 1) * Math.cos((far * Math.PI) / 2) ** 2));
        }
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        rest();
      }}
      {...props}
    >
      <ul className="flex h-11 items-end gap-1">{children}</ul>
    </nav>
  );
}

type DockItemOwnProps = {
  label: string;
  /** The page or app that is open now. */
  active?: boolean;
  /** A count on the corner of the icon. */
  badge?: ReactNode;
  /** Use the child (a link) as the item; put the icon in it. */
  asChild?: boolean;
};
export type DockItemProps = Omit<ComponentProps<"button">, "aria-label"> & DockItemOwnProps;

/** One icon of the dock. Its label shows above it on hover and focus. */
export function DockItem({ label, active, badge, asChild, className, children, ...props }: DockItemProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <li className="relative flex">
      <Comp
        data-slot="dock-item"
        {...(asChild ? {} : { type: "button" as const })}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        className={cn(
          "peer flex size-[calc(2.75rem*var(--dock-scale,1))] cursor-pointer items-center justify-center rounded-lg text-fg transition-[width,height,background-color] duration-(--duration-fast) ease-out hover:bg-muted [&_svg]:size-1/2",
          active && "bg-muted text-link",
          className,
        )}
        {...props}
      >
        {children}
      </Comp>
      {active && <span aria-hidden="true" className="absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-link" />}
      {badge !== undefined && (
        <span className="pointer-events-none absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg">
          {badge}
        </span>
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-3 -translate-x-1/2 translate-y-1 rounded-md bg-fg px-2 py-1 text-caption font-medium whitespace-nowrap text-bg opacity-0 transition-[opacity,translate] duration-(--duration-fast) peer-hover:visible peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:translate-y-0 peer-focus-visible:opacity-100"
      >
        {label}
      </span>
    </li>
  );
}

/** A thin line between two groups of items. */
export function DockSeparator({ className, ...props }: ComponentProps<"li">) {
  return <li aria-hidden="true" className={cn("mx-1 h-8 w-px shrink-0 self-center bg-line", className)} {...props} />;
}
