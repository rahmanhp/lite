"use client";

import { useRef, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { useInView } from "./effect-utils";

const FROM = { up: "translate-y-3", down: "-translate-y-3", left: "translate-x-3", right: "-translate-x-3", none: "" };

export type BlurFadeProps = Omit<ComponentProps<"div">, "ref"> & {
  /** Milliseconds to wait. Count up in a group: 0, 80, 160… */
  delay?: number;
  /** The way it moves while it comes in. */
  direction?: keyof typeof FROM;
  /** Comes in again every time it gets on the screen. */
  repeat?: boolean;
};

/** Brings its content in once it is on the screen: from soft and see-through to sharp. */
export function BlurFade({ delay = 0, direction = "up", repeat = false, className, style, ...props }: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, !repeat);
  return (
    <div
      ref={ref}
      data-slot="blur-fade"
      data-shown={seen || undefined}
      className={cn(
        "transition-[opacity,translate,filter] duration-(--duration-spring-gentle) ease-out",
        // Without JavaScript nothing would ever bring it in.
        "[@media(scripting:none)]:translate-none [@media(scripting:none)]:opacity-100 [@media(scripting:none)]:blur-none",
        // The keyboard can get here before the page has scrolled.
        "focus-within:translate-none focus-within:opacity-100 focus-within:blur-none",
        !seen && ["opacity-0 blur-[0.375rem]", FROM[direction]],
        className,
      )}
      style={{ transitionDelay: seen ? `${delay}ms` : undefined, ...style }}
      {...props}
    />
  );
}
