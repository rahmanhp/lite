import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Figma `Web / Input`: sm 32, md 36, lg 44; Hover `line-strong`, Focus `link`, Error `danger`, Disabled `muted`. */
export const inputVariants = cva(
  "flex w-full min-w-0 rounded-md border border-line bg-bg text-fg transition-colors placeholder:text-fg-subtle hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none aria-invalid:border-danger aria-invalid:focus-visible:ring-danger disabled:cursor-not-allowed disabled:border-line disabled:bg-muted disabled:text-fg-subtle",
  {
    variants: {
      size: {
        sm: "h-8 px-2.5 text-small",
        md: "h-9 px-3 text-small",
        lg: "h-11 px-3.5 text-body",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const ICON_PAD = { sm: "pl-8.5", md: "pl-9", lg: "pl-9.5" } as const;
const ICON_POS = { sm: "left-2.5", md: "left-3", lg: "left-3.5" } as const;

export type InputProps = Omit<ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants> & {
    /** A 16px icon inside the field, before the value (decorative). */
    leadingIcon?: ReactNode;
  };

export function Input({ className, size, leadingIcon, type = "text", ...props }: InputProps) {
  const input = (
    <input
      data-slot="input"
      type={type}
      className={cn(inputVariants({ size }), leadingIcon && ICON_PAD[size ?? "md"], !leadingIcon && className)}
      {...props}
    />
  );
  if (!leadingIcon) return input;
  return (
    <div data-slot="input-group" className={cn("relative flex w-full", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 flex -translate-y-1/2 text-fg-muted [&_svg]:size-4",
          ICON_POS[size ?? "md"],
        )}
      >
        {leadingIcon}
      </span>
      {input}
    </div>
  );
}
