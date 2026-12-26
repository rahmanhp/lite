import { tick, untrack } from "svelte";

/**
 * `<Input {@attach takeFocus} />`: the element takes the focus when it comes in. The `autofocus` attribute only does so
 * while nothing else has the focus, and the button that was just pressed often does.
 */
export function takeFocus(element: HTMLElement) {
  untrack(() => element.focus());
}

/** Call it before a change that moves the focused element: the browser drops the focus when an element moves in the page. */
export function keepFocus() {
  const held = document.activeElement;
  void tick().then(() => {
    if (held instanceof HTMLElement && held.isConnected && document.activeElement !== held) held.focus({ preventScroll: true });
  });
}
