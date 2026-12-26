/** @jsxImportSource preact */
import { Button, type ButtonProps } from "../button/preact";
import { type ConfettiOptions, fireConfetti } from "./confetti";

export type ConfettiButtonProps = ButtonProps & { options?: ConfettiOptions };
/** A button that throws confetti from itself. */
export function ConfettiButton({ options, onClick, ...props }: ConfettiButtonProps) {
  return (
    <Button
      data-slot="confetti-button"
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const box = event.currentTarget.getBoundingClientRect();
        fireConfetti({ x: box.left + box.width / 2, y: box.top, ...options });
      }}
      {...props}
    />
  );
}
