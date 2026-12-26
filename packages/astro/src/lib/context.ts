// @ts-ignore -- a project without `@types/node` doesn't know this module; `Storage` below says what is used of it.
import { AsyncLocalStorage } from "node:async_hooks";

interface Storage<T> {
  run<R>(value: T, render: () => R): R;
  getStore(): T | undefined;
}

/**
 * What a parent hands to the parts in its slot. Astro has no context of its own, so a parent renders its slot inside
 * `provide` and the parts read it with `use()`:
 *
 *   const content = await TabsContext.provide({ value }, () => Astro.slots.render("default"));
 */
export function createContext<T>(fallback: T) {
  const storage = new AsyncLocalStorage() as Storage<T>;
  return {
    use: () => storage.getStore() ?? fallback,
    provide: <R>(value: T, render: () => R) => storage.run(value, render),
  };
}
