import { useSyncExternalStore } from "react";

/**
 * A choice the visitor makes once for the whole site, such as npm or pnpm: saved in the browser and followed by every
 * place that shows it, in every tab. The server render (and the first client render) is the first option.
 */
export function createChoice<T extends string>(key: string, options: readonly T[]) {
  const change = `${key}-change`;
  /** The pick when storage is off (private mode, blocked), kept until the page is left. */
  let memory: T | undefined;

  const read = (): T => {
    try {
      const value = localStorage.getItem(key);
      return options.find((option) => option === value) ?? options[0];
    } catch {
      return options[0];
    }
  };
  const subscribe = (onChange: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === key) onChange();
    };
    window.addEventListener(change, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(change, onChange);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    useValue: (): T => useSyncExternalStore(subscribe, () => memory ?? read(), () => options[0]),
    set: (value: T) => {
      try {
        localStorage.setItem(key, value);
      } catch {
        memory = value;
      }
      window.dispatchEvent(new Event(change));
    },
  };
}
