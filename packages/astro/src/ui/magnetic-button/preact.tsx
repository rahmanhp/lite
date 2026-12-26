/** @jsxImportSource preact */
import { useEffect, useRef } from "preact/compat";
import { cn } from "@/lib/cn";
import { Button, type ButtonProps } from "../button/preact";
import { isCalm } from "../effect-utils/effect-utils";

export type MagneticButtonProps = Omit<ButtonProps, "ref"> & {
  /** How near the mouse has to be, in px from the edge. */
  reach?: number;
  /** How much of the way it follows, from 0 to 1. */
  strength?: number;
};
/** A button that leans towards the mouse when it comes near, and springs back. It stays put for touch and keyboard. */
export function MagneticButton({ reach = 48, strength = 0.3, className, ...props }: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const button = ref.current;
      if (!button || event.pointerType !== "mouse") return;
      // Its own place on the page, without the step it already took.
      const [dx, dy] = (button.style.translate || "0px 0px").split(" ").map(parseFloat);
      const box = button.getBoundingClientRect();
      const x = event.clientX - (box.left - (dx || 0) + box.width / 2);
      const y = event.clientY - (box.top - (dy || 0) + box.height / 2);
      const near = Math.abs(x) < box.width / 2 + reach && Math.abs(y) < box.height / 2 + reach && !button.disabled && !isCalm();
      const next = near ? `${(x * strength).toFixed(1)}px ${(y * strength).toFixed(1)}px` : "";
      if (button.style.translate !== next) button.style.translate = next;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reach, strength]);
  return (
    <Button
      ref={ref}
      data-slot="magnetic-button"
      className={cn("transition-[translate,background-color] duration-(--duration-spring-snappy) ease-spring-snappy", className)}
      {...props}
    />
  );
}
