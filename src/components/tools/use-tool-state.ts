"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // Storage blocked: the tool runs on its defaults.
  }
}

/**
 * State that a tool keeps in local storage under `liteds:tools:<key>`, so settings survive a reload. The server and the
 * first client render use `initial`; nothing ever leaves the browser. `initial` must be a constant per tool.
 */
export function useToolState<T extends object>(key: string, initial: T) {
  const storageKey = `liteds:tools:${key}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(storageKey),
    () => null,
  );
  const value = useMemo<T>(() => {
    if (!raw) return initial;
    try {
      return { ...initial, ...JSON.parse(raw) };
    } catch {
      return initial;
    }
  }, [raw, initial]);

  const setValue = useCallback(
    (next: T | ((current: T) => T)) => {
      const current = (() => {
        const saved = read(storageKey);
        try {
          return saved ? { ...initial, ...JSON.parse(saved) } : initial;
        } catch {
          return initial;
        }
      })();
      const resolved = typeof next === "function" ? (next as (c: T) => T)(current) : next;
      try {
        localStorage.setItem(storageKey, JSON.stringify(resolved));
      } catch {
        // Storage full or blocked; nothing to keep.
      }
      listeners.forEach((l) => l());
    },
    [storageKey, initial],
  );

  return [value, setValue] as const;
}
