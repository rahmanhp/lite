import { Directive, type Signal, afterRenderEffect, linkedSignal, untracked } from "@angular/core";
import { hostElement } from "./reactive";

/** What every part that opens in place needs: its height for the animation, and the content away once it is closed. */
@Directive({ host: { "[attr.data-state]": "open() ? 'open' : 'closed'", "[attr.hidden]": "shown() ? null : ''" } })
export abstract class Collapse {
  protected abstract readonly open: Signal<boolean>;
  /** The name in the CSS variables: `--radix-collapsible-content-height`. */
  protected readonly kind: string = "collapsible";
  private readonly element = hostElement();
  /** The content is there while it is open, and until the closing animation ends. */
  protected readonly shown = linkedSignal<boolean, boolean>({
    source: () => this.open(),
    computation: (open, before) => open || before?.value === true,
  });

  constructor() {
    let first = true;
    afterRenderEffect(() => {
      const open = this.open();
      const { element } = this;
      if (open) {
        const { animationName } = element.style;
        element.style.animationName = "none";
        element.style.setProperty(`--radix-${this.kind}-content-height`, `${element.scrollHeight}px`);
        element.style.setProperty(`--radix-${this.kind}-content-width`, `${element.scrollWidth}px`);
        // Open from the start: nothing to play.
        element.style.animationName = first ? "none" : animationName;
      } else {
        element.style.animationName = "";
        const playing = element.getAnimations?.() ?? [];
        const done = () => !untracked(this.open) && this.shown.set(false);
        if (playing.length) void Promise.allSettled(playing.map((animation) => animation.finished)).then(done);
        else done();
      }
      first = false;
    });
  }
}
