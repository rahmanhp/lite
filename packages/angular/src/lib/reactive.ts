import {
  DestroyRef,
  type EffectCleanupRegisterFn,
  ElementRef,
  type ModelSignal,
  type Signal,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from "@angular/core";

let ids = 0;

/** An id for `aria-labelledby` and the like, different for every component on the page. */
export const uid = () => `ng-${++ids}`;

/** The element a directive or component is on. */
export const hostElement = <T extends Element = HTMLElement>() => inject<ElementRef<T>>(ElementRef).nativeElement;

/** The element behind a `viewChild(…, { read: ElementRef })`. */
export const elementOf = <T extends Element>(query: Signal<ElementRef<T> | undefined>) => computed(() => query()?.nativeElement ?? null);

/** `1` to `count`, for `@for`. */
export const range = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

/** Waits until the page shows the latest state. */
export const tick = () => new Promise<void>((done) => setTimeout(done));

/** Runs `run` when `source` changes; for its first value only with `now`. */
export function watch<T>(source: () => T, run: (value: T, before: T, onCleanup: EffectCleanupRegisterFn) => void, now = false) {
  let before: T;
  let first = true;
  // Without `computed`, a run that finds the same value would still clean up what the last one started.
  const current = computed(source);
  effect((onCleanup) => {
    const value = current();
    if (first ? now : !Object.is(value, before)) {
      const old = before;
      untracked(() => run(value, old, onCleanup));
    }
    first = false;
    before = value;
  });
}

/** Like `watch`, but after the page shows the change: for focus, scrolling and measuring. */
export function watchDrawn<T>(source: () => T, run: (value: T, before: T) => void, now = false) {
  let before: T;
  let first = true;
  const current = computed(source);
  afterRenderEffect(() => {
    const value = current();
    const old = before;
    const changed = first ? now : !Object.is(value, old);
    first = false;
    before = value;
    if (changed) untracked(() => run(value, old));
  });
}

/** A signal that can be set, over a `model` that may not be set yet. */
export type Controlled<T> = Signal<T> & { set: (value: T) => void; update: (change: (value: T) => T) => void };

/** The value of a `model`, or `start` as long as nobody gave it one. */
export function controlled<T>(value: ModelSignal<T | undefined>, start: () => T, onChange?: (value: T) => void): Controlled<T> {
  const current = computed(() => value() ?? start());
  const set = (next: T) => {
    value.set(next);
    onChange?.(next);
  };
  return Object.assign(current, { set, update: (change: (value: T) => T) => set(change(untracked(current))) });
}

/**
 * A value that lives outside Angular, such as a media query or an attribute of the page. The server and the first
 * render use `server`, so the page hydrates cleanly; from then on it follows `subscribe`.
 */
export function external<T>(subscribe: (notify: () => void) => (() => void) | void, read: () => T, server: T): Signal<T> {
  const value = signal(server);
  const destroy = inject(DestroyRef);
  afterNextRender(() => {
    const stop = subscribe(() => value.set(read()));
    value.set(read());
    destroy.onDestroy(() => stop?.());
  });
  return value.asReadonly();
}

/** The keys of an object with their own names as type, for `@for`. */
export const keys = <T extends object>(value: T) => Object.keys(value) as (keyof T & string)[];

/** For a component that puts the classes it is given on a part inside: the box around it has only its own. */
export function passClass(own = "") {
  const element = hostElement();
  if (own) element.setAttribute("class", own);
  else element.removeAttribute("class");
}
