import type { ComponentPublicInstance, ObjectDirective } from "vue";

/** The element behind a template ref, which holds the component when the ref is on one: `elementOf(undo.value)?.focus()`. */
export const elementOf = <T extends HTMLElement = HTMLElement>(target: ComponentPublicInstance | HTMLElement | null | undefined) =>
  ((target && "$el" in target ? target.$el : target) ?? undefined) as T | undefined;

/**
 * `v-focus`: the element, or the field in it, takes the focus when it comes in. The `autofocus` attribute only works while
 * the page loads.
 */
export const vFocus: ObjectDirective<HTMLElement> = {
  mounted: (element) => {
    const target = element.matches("input, textarea, button, a") ? element : element.querySelector<HTMLElement>("input, textarea, button");
    target?.focus();
  },
};

/**
 * For `@open-auto-focus` of a popover, where Reka does two things differently from a dialog. A panel with its own name
 * keeps it, instead of the name of its trigger; and when nothing in the panel can take the focus, the panel itself does.
 */
export function openPanel(event: Event, name: Record<string, unknown>) {
  const box = event.target as HTMLElement;
  const panel = box.matches("[role=dialog]") ? box : box.querySelector<HTMLElement>("[role=dialog]");
  if (name["aria-labelledby"]) panel?.setAttribute("aria-labelledby", String(name["aria-labelledby"]));
  else if (name["aria-label"]) panel?.removeAttribute("aria-labelledby");
  queueMicrotask(() => {
    if (!event.defaultPrevented && !box.contains(document.activeElement)) panel?.focus({ preventScroll: true });
  });
}
