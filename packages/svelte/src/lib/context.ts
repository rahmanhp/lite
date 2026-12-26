import { getContext, setContext } from "svelte";

/** A value that a component gives to everything inside it. Read and written as a function, so it stays up to date. */
export function createContext<T>(fallback: T) {
  const key = Symbol("lite");
  return {
    set: (value: () => T) => void setContext(key, value),
    get: () => getContext<(() => T) | undefined>(key) ?? (() => fallback),
  };
}
