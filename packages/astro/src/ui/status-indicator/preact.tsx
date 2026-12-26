/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import type { ComponentProps } from "@/lib/props";
import { SIZES, TONES } from "./status-indicator";

export type StatusIndicatorProps = ComponentProps<"span"> & {
  tone?: keyof typeof TONES;
  /** The state in words, such as "Online". Screen readers always hear it. */
  children: Content;
  /** Shows the dot alone, on an Avatar or in a tight table. */
  hideLabel?: boolean;
  /** Waves around the dot, for something that happens right now. */
  pulse?: boolean;
  size?: keyof typeof SIZES;
};
/**
 * A dot with a word: is it online, does it work, is it live. The neutral dot is an open ring, so "off" does not
 * depend on its color.
 */
export function StatusIndicator({ tone = "neutral", hideLabel = false, pulse = false, size = "md", className, children, ...props }: StatusIndicatorProps) {
  const [text, dot] = SIZES[size];
  return (
    <span data-slot="status-indicator" data-tone={tone} className={cn("inline-flex items-center font-medium text-fg", text, className)} {...props}>
      <span aria-hidden="true" className={cn("relative flex shrink-0 rounded-full", dot, TONES[tone])}>
        {pulse && <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />}
        <span className={cn("relative size-full rounded-full", tone === "neutral" ? "border-[1.5px] border-current" : "bg-current")} />
      </span>
      <span className={cn(hideLabel && "sr-only")}>{children}</span>
    </span>
  );
}
