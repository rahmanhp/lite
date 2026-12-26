import { Component, input, signal } from "@angular/core";
import { Button } from "./button";

type Ripple = { id: number; x: number; y: number; size: number };

/** A button with a wave that spreads from where it is pressed. From the keyboard it starts in the middle. */
@Component({
  selector: "[liteRippleButton]",
  host: { "data-slot": "ripple-button", "(click)": "onClick($event)" },
  template: `
    @for (ripple of ripples(); track ripple.id) {
      <span
        aria-hidden="true"
        data-slot="ripple"
        class="pointer-events-none absolute -z-10 animate-ripple rounded-full bg-current"
        [style]="{
          left: ripple.x - ripple.size / 2 + 'px',
          top: ripple.y - ripple.size / 2 + 'px',
          width: ripple.size + 'px',
          height: ripple.size + 'px',
        }"
        (animationend)="remove(ripple.id)"
      ></span>
    }
    <ng-content />
  `,
})
export class RippleButton extends Button {
  protected override readonly more = "relative isolate overflow-hidden";
  protected readonly ripples = signal<Ripple[]>([]);
  private next = 0;
  protected onClick(event: MouseEvent) {
    const box = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
    // A press with Enter or Space has no place of its own.
    const keyboard = event.detail === 0;
    const x = keyboard ? box.width / 2 : event.clientX - box.left;
    const y = keyboard ? box.height / 2 : event.clientY - box.top;
    const size = 2 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    this.next += 1;
    this.ripples.set([...this.ripples(), { id: this.next, x, y, size }]);
  }
  protected remove(id: number) {
    this.ripples.update((ripples) => ripples.filter((ripple) => ripple.id !== id));
  }
}
