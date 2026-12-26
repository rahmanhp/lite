/** @jsxImportSource preact */
import { useEffect, useLayoutEffect, useRef, useState } from "preact/compat";
import { createDrag } from "@/lib/browser/drag";
import { flip } from "@/lib/browser/motion";
import type { Content } from "@/lib/content";
import { useId } from "./core";

/** The words of a drag, for screen readers. */
export type DragWords = { help: string; picked: string; moved: string; dropped: string; cancelled: string };

type Settings = {
  root: { current: HTMLElement | null };
  onPlace: (id: string, list: string, index: number) => void;
  onDrop: (id: string) => void;
  onCancel: (id: string) => void;
  onStart?: (id: string) => void;
  /** A held card stays pale in its list while this copy follows the pointer. */
  copy?: (item: HTMLElement) => HTMLElement;
  /** Fills a text for a part that is where it is now. */
  say: (text: string, id: string) => string;
  words: DragWords;
};

/** Rows and cards that people put in another order, with a mouse, a finger or the keys. */
export function useDrag(settings: Settings) {
  const latest = useRef(settings);
  latest.current = settings;
  const [held, setHeld] = useState<{ id: string; keys: boolean } | null>(null);
  const [news, setNews] = useState<{ text: string; id: string } | null>(null);
  const help = useId();
  const now = useRef(held);
  now.current = held;
  const root = settings.root;
  const [drag] = useState(() =>
    createDrag({
      root: () => latest.current.root.current,
      copy: settings.copy && ((item) => latest.current.copy!(item)),
      onStart: (id) => {
        latest.current.onStart?.(id);
        setHeld({ id, keys: false });
        setNews({ text: latest.current.words.picked, id });
      },
      onPlace: (id, list, index) => {
        latest.current.onPlace(id, list, index);
        setNews((old) => (old?.id === id && old.text === latest.current.words.moved ? old : { text: latest.current.words.moved, id }));
      },
      onDrop: (id) => {
        setHeld(null);
        latest.current.onDrop(id);
        setNews({ text: latest.current.words.dropped, id });
      },
      onCancel: (id) => {
        setHeld(null);
        latest.current.onCancel(id);
        setNews({ text: latest.current.words.cancelled, id });
      },
    }),
  );
  const [slide] = useState(() =>
    flip(() => root.current, "[data-drag-item]", {
      key: (item) => item.dataset.dragItem ?? "",
      skip: (item) => !settings.copy && now.current?.keys === false && item.dataset.dragItem === now.current.id,
      duration: 220,
    }),
  );
  // Every new order slides into place: read before the page changes, play after it.
  const read = useRef(false);
  if (typeof window !== "undefined" && read.current) slide.read();
  useLayoutEffect(() => {
    if (read.current) slide.play();
    read.current = true;
  });
  useEffect(() => drag.cancel, [drag]);

  /** What the handle of a part needs. */
  const handle = (id: string, disabled = false) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-roledescription": "sortable",
    "aria-describedby": help,
    "aria-disabled": disabled,
    onPointerDown: (event: PointerEvent) => !disabled && drag.press(event, id),
    onKeyDown: (event: KeyboardEvent) => {
      if (disabled || event.target !== event.currentTarget) return;
      const mine = held?.id === id && held.keys;
      const put = (done: () => void) => {
        event.preventDefault();
        event.stopPropagation();
        done();
      };
      if (!mine) {
        if (event.key === " ")
          put(() => {
            settings.onStart?.(id);
            setHeld({ id, keys: true });
            setNews({ text: settings.words.picked, id });
          });
        return;
      }
      const finish = (text: string, done: (id: string) => void) => {
        setHeld(null);
        done(id);
        setNews({ text, id });
      };
      if (event.key === " " || event.key === "Enter") put(() => finish(settings.words.dropped, settings.onDrop));
      else if (event.key === "Escape") put(() => finish(settings.words.cancelled, settings.onCancel));
      else if (event.key.startsWith("Arrow")) put(() => void drag.step(event.key, id));
    },
    onBlur: () => {
      // A list drawn in a new order can take the focus away for a moment.
      if (held?.id !== id || !held.keys) return;
      requestAnimationFrame(() => {
        const item = root.current?.querySelector<HTMLElement>(`[data-drag-item="${CSS.escape(id)}"] [aria-roledescription], [data-drag-item="${CSS.escape(id)}"][aria-roledescription]`);
        if (now.current?.id === id && document.activeElement === document.body) item?.focus();
      });
    },
  });
  const status: Content = (
    <>
      <span id={help} hidden>
        {settings.words.help}
      </span>
      <span aria-live="assertive" className="sr-only">
        {news && settings.say(news.text, news.id)}
      </span>
    </>
  );
  return { held: held?.id ?? null, handle, status, start: drag.press };
}
