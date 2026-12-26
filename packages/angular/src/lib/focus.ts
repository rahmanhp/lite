import { afterNextRender, Directive, type Injector } from "@angular/core";
import { hostElement } from "./reactive";

/**
 * The element, or the field in it, takes the focus when it comes in. The `autofocus` attribute only works while the page
 * loads.
 */
@Directive({ selector: "[liteFocus]" })
export class Focus {
  constructor() {
    const element = hostElement();
    afterNextRender(() => {
      const target = element.matches("input, textarea, button, a")
        ? element
        : element.querySelector<HTMLElement>("input, textarea, button");
      target?.focus();
    });
  }
}

/**
 * Call it before a change that puts rows in another order: Angular may move the row that holds the focus, and an element
 * that moves in the page loses it.
 */
export function keepFocus(injector: Injector) {
  const held = document.activeElement;
  afterNextRender(
    () => {
      if (held instanceof HTMLElement && held.isConnected && document.activeElement !== held) held.focus({ preventScroll: true });
    },
    { injector },
  );
}
