import { Fragment } from "react";
import { Kbd } from "@/components/ui/kbd";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";

/**
 * A keyboard shortcut hint such as `mod+K`: `mod` shows as ⌘ on Apple devices and Ctrl elsewhere, and the hint only
 * shows on devices with a keyboard (`data-kbd`, set by `KEYBOARD_SCRIPT`). Decorative: the control it belongs to carries
 * `aria-keyshortcuts`.
 */
export function Shortcut({ keys, className }: { keys: string; className?: string }) {
  const parts = keys.split("+");
  return (
    <Kbd aria-hidden="true" className={cn("hidden gap-1 kbd:inline-flex", className)}>
      {parts.map((key) => (
        <Fragment key={key}>
          {key === "mod" ? (
            <>
              <span className="kbd-ctrl:hidden">{copy.site.keys.mac}</span>
              <span className="hidden kbd-ctrl:inline">{copy.site.keys.ctrl}</span>
            </>
          ) : (
            <span>{key}</span>
          )}
        </Fragment>
      ))}
    </Kbd>
  );
}
