/** @jsxImportSource preact */
import { useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { Button, type ButtonProps } from "../button/preact";
import type { Ripple } from "./ripple-button";

export type RippleButtonProps = Omit<ButtonProps, "asChild">;
/** A button with a wave that spreads from where it is pressed. From the keyboard it starts in the middle. */
export function RippleButton({ className, onClick, children, ...props }: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const next = useRef(0);
  return (
    <Button
      data-slot="ripple-button"
      className={cn("relative isolate overflow-hidden", className)}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        // A press with Enter or Space has no place of its own.
        const keyboard = event.detail === 0;
        const x = keyboard ? box.width / 2 : event.clientX - box.left;
        const y = keyboard ? box.height / 2 : event.clientY - box.top;
        const size = 2 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
        next.current += 1;
        setRipples([...ripples, { id: next.current, x, y, size }]);
        onClick?.(event);
      }}
      {...props}
    >
      {ripples.map(({ id, x, y, size }) => (
        <span
          key={id}
          aria-hidden="true"
          data-slot="ripple"
          className="pointer-events-none absolute -z-10 animate-ripple rounded-full bg-current"
          style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
          onAnimationEnd={() => setRipples((all) => all.filter((ripple) => ripple.id !== id))}
        />
      ))}
      {children}
    </Button>
  );
}
