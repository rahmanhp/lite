"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { TextTag } from "./effect-utils";

export type TextMorphProps = Omit<ComponentProps<"span">, "children" | "ref"> & {
  children: string;
  as?: TextTag;
};

/** Text that turns into the next text: letters in both slide to their new place, the others fade in and out. */
export function TextMorph({ children, as: Tag = "span", className, ...props }: TextMorphProps) {
  const id = useId();
  const count: Record<string, number> = {};
  const letters = [...children].map((letter) => {
    count[letter] = (count[letter] ?? 0) + 1;
    return { letter, key: `${letter}${count[letter]}` };
  });
  return (
    <Tag data-slot="text-morph" className={cn(className)} {...props}>
      <span className="sr-only">{children}</span>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 320, damping: 30 }}>
        <span aria-hidden="true" className="inline-block whitespace-pre">
          <AnimatePresence mode="popLayout" initial={false}>
            {letters.map(({ letter, key }) => (
              <motion.span
                key={key}
                layoutId={`${id}-${key}`}
                layout="position"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
                className="inline-block"
              >
                {letter}
              </motion.span>
            ))}
          </AnimatePresence>
        </span>
      </MotionConfig>
    </Tag>
  );
}
