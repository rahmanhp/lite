import { Directive, type Signal, afterNextRender, computed, inject, input, signal } from "@angular/core";
import { hostElement } from "./reactive";

/**
 * One stop for Tab in a row of controls, with the arrow keys to move in it: Tabs, Radio Group, Toggle Group, Toolbar.
 * The items carry `data-lite-roving`.
 */
@Directive({ host: { "(keydown)": "onArrow($event)", "(focusin)": "onFocus($event)" } })
export abstract class Roving {
  protected readonly element = hostElement();
  readonly orientation = input<"horizontal" | "vertical" | undefined>("horizontal");
  readonly loop = input(true);
  /** The item Tab goes to, when none is selected. */
  readonly stop = signal<Element | null>(null);

  constructor() {
    afterNextRender(() => this.stop.update((stop) => stop ?? this.items()[0] ?? null));
  }
  protected items() {
    return [...this.element.querySelectorAll<HTMLElement>("[data-lite-roving]")].filter(
      (item) => !item.matches(":disabled,[data-disabled]") && item.closest("[data-lite-roving-group]") === this.element,
    );
  }
  protected onFocus(event: Event) {
    const item = (event.target as Element).closest("[data-lite-roving]");
    if (item) this.stop.set(item);
  }
  /** What moving to an item does besides focus. */
  protected moved(_item: HTMLElement) {}

  protected onArrow(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const items = this.items();
    const at = items.indexOf(target.closest<HTMLElement>("[data-lite-roving]")!);
    if (at < 0) return;
    const direction = this.orientation();
    const rtl = getComputedStyle(this.element).direction === "rtl";
    const steps: Record<string, number> = {
      ...(direction !== "vertical" && { ArrowRight: at + (rtl ? -1 : 1), ArrowLeft: at + (rtl ? 1 : -1) }),
      ...(direction !== "horizontal" && { ArrowDown: at + 1, ArrowUp: at - 1 }),
      Home: 0,
      End: items.length - 1,
    };
    if (!(event.key in steps)) return;
    event.preventDefault();
    const wanted = steps[event.key];
    const next = items[this.loop() ? (wanted + items.length) % items.length : Math.max(0, Math.min(items.length - 1, wanted))];
    next?.focus();
    if (next) this.moved(next);
  }
}

/** `tabindex` of an item: the selected one is the stop, or else the last one that had focus. */
export function rovingIndex(group: Roving, selected?: Signal<boolean>, any?: Signal<boolean>) {
  const element = hostElement();
  return computed(() => ((any?.() ? selected?.() : group.stop() === element) ? 0 : -1));
}
