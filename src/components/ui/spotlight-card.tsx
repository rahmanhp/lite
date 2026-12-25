"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type SpotlightCardProps = ComponentProps<"div"> & {
  /** How wide the light is, in px. */
  size?: number;
};

const LIGHT = "pointer-events-none absolute rounded-[inherit] opacity-0 transition-opacity duration-(--duration-slower) group-hover/spotlight:opacity-100 group-focus-within/spotlight:opacity-100";

/** A card with a soft light under the mouse, on its face and on its border. */
export function SpotlightCard({ size = 360, className, onPointerMove, children, ...props }: SpotlightCardProps) {
  const at = "var(--spot-x, 50%) var(--spot-y, 0%)";
  return (
    <div
      data-slot="spotlight-card"
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const card = event.currentTarget;
        const box = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
        card.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
      }}
      className={cn("group/spotlight relative isolate flex flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-fg", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(LIGHT, "inset-0 -z-10")}
        style={{ backgroundImage: `radial-gradient(${size}px circle at ${at}, color-mix(in srgb, var(--color-link) 12%, transparent), transparent 70%)` }}
      />
      <span
        aria-hidden="true"
        className={cn(LIGHT, "-inset-px p-px")}
        style={{
          backgroundImage: `radial-gradient(${size * 0.7}px circle at ${at}, var(--color-link), transparent 70%)`,
          mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
        }}
      />
      {children}
    </div>
  );
}
