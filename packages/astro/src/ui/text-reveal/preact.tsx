/** @jsxImportSource preact */
import { type CSSProperties, type RefObject, useEffect, useRef } from "preact/compat";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import type { TextTag } from "../effect-utils/effect-utils";
import { useCalm, useInView } from "../effect-utils/preact";

export type TextRevealProps = Omit<ComponentProps<"p">, "children" | "ref"> & {
  children: string;
  as?: TextTag;
  /** `view`: the words come up one by one, once. `scroll`: they get their color while people scroll. */
  by?: "view" | "scroll";
  /** Milliseconds between two words, for `view`. */
  stagger?: number;
  /** The area that scrolls, for `scroll`. Leave it out for the page. */
  target?: RefObject<HTMLElement | null>;
};
/** Text that shows up word by word. Screen readers get the whole text at once. */
export function TextReveal({ children, as: Tag = "p", by = "view", stagger = 50, target, className, style, ...props }: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const calm = useCalm();
  const seen = useInView(ref);
  const words = children.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const text = ref.current;
    if (by !== "scroll" || !text) return;
    if (calm) {
      text.style.setProperty("--reveal", "1");
      return;
    }
    const area = target?.current;
    const from: HTMLElement | Window = area ?? window;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = text.getBoundingClientRect();
        const top = area?.getBoundingClientRect().top ?? 0;
        const height = area?.clientHeight ?? window.innerHeight;
        // From the moment the text is a little way in, until its end stands above the middle.
        const start = top + height * 0.85;
        const way = height * 0.4 + box.height;
        text.style.setProperty("--reveal", String(Math.max(0, Math.min(1, (start - box.top) / way))));
      });
    };
    measure();
    from.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      from.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [by, target, calm]);

  return (
    <Tag
      ref={ref as RefObject<never>}
      data-slot="text-reveal"
      data-shown={seen || undefined}
      className={cn("text-fg", className)}
      // Without JavaScript the text is simply there.
      style={{ "--reveal": 1, ...style } as CSSProperties}
      {...props}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            {by === "scroll" ? (
              // Starts at 0.6, so that the words that still wait pass AA contrast.
              <span style={{ opacity: `calc(0.6 + 0.4 * clamp(0, var(--reveal) * ${words.length} - ${i}, 1))` }}>{word}</span>
            ) : (
              <span className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
                <span
                  className={cn(
                    "inline-block transition-[translate] duration-(--duration-spring-gentle) ease-out [@media(scripting:none)]:translate-y-0 [@media(scripting:none)]:opacity-100",
                    seen ? "translate-y-0" : "translate-y-full opacity-0",
                  )}
                  style={{ transitionDelay: `${i * stagger}ms` }}
                >
                  {word}
                </span>
              </span>
            )}
          </span>
        ))}
      </span>
    </Tag>
  );
}
