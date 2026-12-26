import { Component, input, numberAttribute } from "@angular/core";
import { Button } from "./button";

/** A button with a light that passes over it now and then, for the one main action of a landing page. */
@Component({
  selector: "button[liteShimmerButton]",
  host: { "data-slot": "shimmer-button", "[style.--effect-duration]": "duration() + 's'" },
  template: `
    <!-- Under the words, so they stay easy to read. -->
    <span
      aria-hidden="true"
      class="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/2 animate-sweep bg-linear-100 from-transparent via-current/20 to-transparent motion-reduce:hidden"
    ></span>
    <ng-content />
  `,
})
export class ShimmerButton extends Button {
  protected override readonly more = "relative isolate overflow-hidden";
  /** Seconds from one pass of the light to the next. */
  readonly duration = input(4, { transform: numberAttribute });
}
