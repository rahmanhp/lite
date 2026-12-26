/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";

export type TypingIndicatorProps = Omit<ComponentProps<"div">, "children"> & {
  /** Text next to the dots, such as "Thinking". */
  label?: string;
  /** What screen readers hear when there is no visible label. */
  "aria-label"?: string;
};
/**
 * Figma `Web / Typing Indicator`: three dots in a message-shaped bubble (36px, radius xl, `muted`), with an optional
 * label. It fades in after 300ms, so a fast reply never makes it flash.
 */
export function TypingIndicator({ label, "aria-label": name = "Typing", className, ...props }: TypingIndicatorProps) {
  return (
    <div
      data-slot="typing-indicator"
      role="status"
      className={cn(
        "inline-flex h-9 w-fit animate-typing-in items-center gap-2.5 rounded-xl bg-muted px-3 text-small text-fg-muted motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="flex items-center gap-1">
        {["", "[animation-delay:150ms]", "[animation-delay:300ms]"].map((delay) => (
          <span
            key={delay}
            className={cn("size-1.5 animate-typing-dot rounded-full bg-fg-muted motion-reduce:animate-none", delay)}
          />
        ))}
      </span>
      {label ? <span>{label}</span> : <span className="sr-only">{name}</span>}
    </div>
  );
}
