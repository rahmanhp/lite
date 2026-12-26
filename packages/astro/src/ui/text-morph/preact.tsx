/** @jsxImportSource preact */
import { useLayoutEffect, useRef, useState } from "preact/compat";
import { flip } from "@/lib/browser/motion";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import type { TextTag } from "../effect-utils/effect-utils";

export type TextMorphProps = Omit<ComponentProps<"span">, "children" | "ref"> & {
  children: string;
  as?: TextTag;
};

/** Text that turns into the next text: letters in both slide to their new place, the others fade in and out. */
export function TextMorph({ children, as: Tag = "span", className, ...props }: TextMorphProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [slide] = useState(() =>
    flip(() => root.current, "[data-letter]", {
      key: (letter) => letter.dataset.letter ?? "",
      enter: [{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "none" }],
      exit: [{ opacity: 1 }, { opacity: 0, transform: "scale(0.6)" }],
      duration: 320,
    }),
  );
  if (typeof window !== "undefined") slide.read();
  useLayoutEffect(() => slide.play());
  const count: Record<string, number> = {};
  return (
    <Tag data-slot="text-morph" className={cn(className)} {...(props as object)}>
      <span className="sr-only">{children}</span>
      <span ref={root} aria-hidden="true" className="relative inline-block whitespace-pre">
        {[...children].map((letter) => {
          count[letter] = (count[letter] ?? 0) + 1;
          const key = `${letter}${count[letter]}`;
          return (
            <span key={key} data-letter={key} className="inline-block">
              {letter}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
