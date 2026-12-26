/** @jsxImportSource preact */
import { useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { useCalm, useInView } from "../effect-utils/preact";

export type TypewriterProps = Omit<ComponentProps<"span">, "children"> & {
  /** The words or sentences it types, one after the other. */
  words: string[];
  /** Milliseconds for a letter. Erasing takes half of it. */
  speed?: number;
  /** Milliseconds a finished word stays. */
  pause?: number;
  /** Starts again after the last one. Without it, the last one stays. */
  loop?: boolean;
  /** Hides the cursor. */
  hideCursor?: boolean;
};
/** Words that are typed and erased, one after the other. Screen readers hear all of them once, as a list. */
export function Typewriter({ words, speed = 70, pause = 1800, loop = true, hideCursor = false, className, ...props }: TypewriterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, false);
  const calm = useCalm();
  const [{ word, length, erasing }, setState] = useState({ word: 0, length: 0, erasing: false });
  const text = words[word % words.length] ?? "";
  const last = !loop && word >= words.length - 1;
  const full = length >= text.length;
  const ended = full && !erasing && (last || words.length < 2);

  useEffect(() => {
    if (!seen || calm || ended) return;
    const wait = erasing ? speed / 2 : full ? pause : speed;
    const timer = setTimeout(() => {
      if (!erasing && !full) setState({ word, length: length + 1, erasing });
      else if (length > 0) setState({ word, length: length - 1, erasing: true });
      else setState({ word: (word + 1) % words.length, length: 0, erasing: false });
    }, wait);
    return () => clearTimeout(timer);
  }, [seen, calm, ended, erasing, full, length, word, words.length, speed, pause]);

  return (
    <span ref={ref} data-slot="typewriter" className={cn(className)} {...props}>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true">
        {calm ? words[0] : text.slice(0, length)}
        {!hideCursor && <span className={cn("ml-[0.06em] inline-block h-[1.05em] w-[0.08em] min-w-px translate-y-[0.18em] bg-link", full && "animate-blink")} />}
        {/* Keeps the height of the line while nothing is typed. */}
        {"\u200b"}
      </span>
    </span>
  );
}
