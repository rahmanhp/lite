/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import type { ComponentProps } from "@/lib/props";
import { ICON_PAD, ICON_POS, inputVariants } from "./input";

export type InputProps = Omit<ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants> & {
    /** A 16px icon inside the field, before the value (decorative). */
    leadingIcon?: Content;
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
