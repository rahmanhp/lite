/** @jsxImportSource preact */
import { pauseSolidIcon, playSolidIcon } from "@liteds/icons";
import { type CSSProperties, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { useCalm } from "../effect-utils/preact";
import { LABELS } from "./marquee";

const PlaySolidIcon = createIcon(playSolidIcon);
const PauseSolidIcon = createIcon(pauseSolidIcon);

export type MarqueeProps = ComponentProps<"div"> & {
  /** Seconds for one round. */
  duration?: number;
  /** Space between the items, as a CSS length. */
  gap?: string;
  /** Runs to the right, or down. */
  reverse?: boolean;
  /** Runs upwards instead of sideways. Give it a height. */
  vertical?: boolean;
  /** Fades the two ends out. */
  fade?: boolean;
  pauseOnHover?: boolean;
  labels?: Partial<typeof LABELS>;
};
/**
 * A row that runs past without an end, such as logos or quotes. It stops under the mouse, while something in it has the
 * focus, and with its pause button. With reduced motion it stands still and scrolls by hand.
 */
export function Marquee({
  duration = 40,
  gap = "1rem",
  reverse = false,
  vertical = false,
  fade = true,
  pauseOnHover = true,
  labels,
  className,
  style,
  children,
  ...props
}: MarqueeProps) {
  const [paused, setPaused] = useState(false);
  const calm = useCalm();
  const l = { ...LABELS, ...labels };
  const side = vertical ? "to bottom" : "to right";
  const run = cn(
    "flex shrink-0 items-stretch justify-around gap-(--marquee-gap)",
    vertical ? "min-h-full animate-marquee-y flex-col" : "min-w-full animate-marquee",
    reverse && "[animation-direction:reverse]",
    pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
    "group-focus-within/marquee:[animation-play-state:paused] motion-reduce:animate-none",
    paused && "[animation-play-state:paused]",
  );
  return (
    <div
      data-slot="marquee"
      data-paused={paused || undefined}
      className={cn("group/marquee relative flex w-full min-w-0", vertical && "h-full min-h-0", className)}
      style={{ "--effect-duration": `${duration}s`, "--marquee-gap": gap, ...style } as CSSProperties}
      {...props}
    >
      {/* Without motion the row scrolls by hand, so the keyboard needs a way in too. */}
      <div
        tabIndex={calm ? 0 : undefined}
        className={cn(
          "flex min-h-0 w-full min-w-0 gap-(--marquee-gap) overflow-hidden focus-visible:-outline-offset-2",
          vertical ? "flex-col motion-reduce:overflow-y-auto" : "motion-reduce:overflow-x-auto",
        )}
        style={fade ? { maskImage: `linear-gradient(${side}, transparent, #000 12%, #000 88%, transparent)` } : undefined}
      >
        <div className={run}>{children}</div>
        {/* The same items again, so the row never shows its end. */}
        <div aria-hidden="true" inert className={cn(run, "motion-reduce:hidden")}>
          {children}
        </div>
      </div>
      <button
        type="button"
        aria-label={paused ? l.play : l.pause}
        onClick={() => setPaused(!paused)}
        className="absolute right-2 bottom-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line bg-bg text-fg opacity-0 shadow-sm transition-opacity group-hover/marquee:opacity-100 hover:bg-muted focus-visible:opacity-100 motion-reduce:hidden pointer-coarse:opacity-100"
      >
        {paused ? <PlaySolidIcon aria-hidden="true" className="size-3.5" /> : <PauseSolidIcon aria-hidden="true" className="size-3.5" />}
      </button>
    </div>
  );
}
