/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { SIZES } from "./spinner";

export type SpinnerProps = Omit<ComponentProps<"svg">, "children"> & {
  size?: keyof typeof SIZES;
  /** What is loading, for screen readers (role="status"). Omit only when nearby text already says it. */
  label?: string;
};
/** Figma `Web / Spinner`: a `muted` ring with a `primary` arc; 16, 20, 24, 32. */
export function Spinner({ className, size = 20, label, ...props }: SpinnerProps) {
  return (
    <svg
      data-slot="spinner"
      viewBox="0 0 24 24"
      fill="none"
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0 animate-spin", SIZES[size], className)}
      {...props}
    >
      <circle cx="12" cy="12" r="10" strokeWidth="3" className="stroke-muted" />
      <path d="M12 2a10 10 0 0 1 10 10" strokeWidth="3" strokeLinecap="round" className="stroke-primary" />
    </svg>
  );
}
