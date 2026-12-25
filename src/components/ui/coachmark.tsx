"use client";

import { CancelStrokeIcon } from "@liteds/icons-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { iconButtonVariants } from "./icon-button";
import { fill } from "./input-utils";
import { floatingPanel } from "./overlay-styles";

const LABELS = {
  back: "Back",
  next: "Next",
  done: "Done",
  skip: "Skip the tour",
  progress: "{step} of {total}",
};

export type CoachmarkStep = {
  /** The element to point at: a CSS selector such as "#new-project". */
  target: string;
  title: string;
  description: ReactNode;
  side?: ComponentProps<typeof PopoverPrimitive.Content>["side"];
};

export type CoachmarkProps = {
  steps: readonly CoachmarkStep[];
  open: boolean;
  /** Called with `false` when people finish the tour or leave it. */
  onOpenChange: (open: boolean) => void;
  /** The step to show, from 0. */
  step?: number;
  onStepChange?: (step: number) => void;
  /** Called only when people reach the end. */
  onComplete?: () => void;
  labels?: Partial<typeof LABELS>;
  className?: string;
};

type Box = { top: number; left: number; width: number; height: number };
/** The space between the element and the edge of its light, in pixels. */
const GAP = 6;

/**
 * A short tour of a page: the page goes dark, one element stays lit, and a card next to it says what it is for. The page
 * scrolls to each element by itself.
 */
export function Coachmark(props: CoachmarkProps) {
  // A closed tour is not on the page at all, so each start begins at the first step.
  return props.open && props.steps.length > 0 ? <Tour {...props} /> : null;
}

function Tour({ steps, onOpenChange, step, onStepChange, onComplete, labels, className }: CoachmarkProps) {
  const l = { ...LABELS, ...labels };
  const [inner, setInner] = useState(0);
  const at = Math.min(step ?? inner, steps.length - 1);
  const current = steps[at];
  const [box, setBox] = useState<Box | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const textId = useId();
  const last = at === steps.length - 1;

  const go = (next: number) => {
    setInner(next);
    onStepChange?.(next);
  };

  useEffect(() => {
    const target = document.querySelector(current.target);
    if (!target) return;
    target.scrollIntoView?.({ block: "center", inline: "nearest" });
    let frame = 0;
    const measure = () => {
      const { top, left, width, height } = target.getBoundingClientRect();
      setBox((now) =>
        now && now.top === top && now.left === left && now.width === width && now.height === height ? now : { top, left, width, height },
      );
      frame = requestAnimationFrame(measure);
    };
    frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [current.target]);

  if (!box) return null;
  return (
    <PopoverPrimitive.Root open modal onOpenChange={(open) => !open && onOpenChange(false)}>
      {createPortal(
        // The scrim is the shadow of the lit box, so the element itself stays as it is.
        <PopoverPrimitive.Anchor asChild>
          <div
            data-slot="coachmark-light"
            aria-hidden="true"
            style={{ top: box.top - GAP, left: box.left - GAP, width: box.width + GAP * 2, height: box.height + GAP * 2 }}
            className="pointer-events-none fixed z-50 animate-fade-in rounded-lg shadow-[0_0_0_200vmax_var(--color-material-scrim)] outline-2 outline-ring transition-[top,left,width,height] duration-(--duration-slow) ease-out"
          />
        </PopoverPrimitive.Anchor>,
        document.body,
      )}
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          data-slot="coachmark"
          aria-labelledby={titleId}
          aria-describedby={textId}
          side={current.side ?? "bottom"}
          sideOffset={12}
          collisionPadding={16}
          // Leaving the tour is a choice: a press next to the card does not end it.
          onPointerDownOutside={(event) => event.preventDefault()}
          onOpenAutoFocus={(event) => {
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            event.preventDefault();
            (event.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-coachmark-next]")?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          className={cn(floatingPanel, "flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-4 p-4 shadow-lg", className)}
        >
          <div aria-live="polite" className="flex flex-col gap-1 pr-8">
            <p id={titleId} className="text-body font-medium text-fg">
              {current.title}
            </p>
            <div id={textId} className="text-small text-fg-muted">
              {current.description}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex-1 text-caption text-fg-muted tabular-nums">{fill(l.progress, { step: at + 1, total: steps.length })}</span>
            {at > 0 && (
              <Button variant="ghost" size="sm" onClick={() => go(at - 1)}>
                {l.back}
              </Button>
            )}
            <Button
              data-coachmark-next=""
              size="sm"
              onClick={() => {
                if (!last) return go(at + 1);
                onComplete?.();
                onOpenChange(false);
              }}
            >
              {last ? l.done : l.next}
            </Button>
          </div>
          <PopoverPrimitive.Close
            aria-label={l.skip}
            className={cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "absolute top-2.5 right-2.5 text-fg-muted")}
          >
            <CancelStrokeIcon aria-hidden="true" />
          </PopoverPrimitive.Close>
          <PopoverPrimitive.Arrow className="fill-bg stroke-line" />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
