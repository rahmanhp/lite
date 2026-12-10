import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Figma `Web / Skeleton`: `muted` blocks (text lines r4, avatars round, media r12) that pulse while loading. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="skeleton" aria-hidden="true" className={cn("animate-pulse rounded-sm bg-muted", className)} {...props} />
  );
}
