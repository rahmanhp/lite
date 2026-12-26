import { useEffect, useState, type ComponentRef, type RefObject } from "react";
import { Dimensions, type View } from "react-native";
import { Text, type TextProps } from "@/components/ui/text";
import { useStill } from "./theme";

/** Shared parts of the effects: "is it on the screen", a slow clock for text, and text in more than one color. */

const LOOK = 150;

/** Whether a view has been on the screen. It stays true from the first time on. */
export function useSeen(ref: RefObject<ComponentRef<typeof View> | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen) return;
    // There is no event for this: a list can move in many ways, so it looks a few times a second until then.
    const look = () =>
      ref.current?.measureInWindow((_x, y, _width, height) => {
        if (y < Dimensions.get("window").height && y + height > 0) setSeen(true);
      });
    const first = requestAnimationFrame(look);
    const timer = setInterval(look, LOOK);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(timer);
    };
  }, [ref, seen]);
  return seen;
}

const FRAME = 60;
/** Runs from 0 to 1 again and again, in steps that are enough for the color of a few letters. `null` while it stands still. */
export function useTicks(on: boolean, seconds: number) {
  const still = useStill();
  const [at, setAt] = useState<number | null>(null);
  const running = on && !still;
  useEffect(() => {
    if (!running) return;
    const start = Date.now();
    const timer = setInterval(() => setAt((((Date.now() - start) / 1000) % seconds) / seconds), FRAME);
    return () => {
      clearInterval(timer);
      setAt(null);
    };
  }, [running, seconds]);
  return at;
}

/** A color between two `#rrggbb` colors. */
export function mix(from: string, to: string, share: number) {
  const [a, b] = [parseInt(from.slice(1, 7), 16), parseInt(to.slice(1, 7), 16)];
  const part = (shift: number) => Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * share);
  return `#${((1 << 24) | (part(16) << 16) | (part(8) << 8) | part(0)).toString(16).slice(1)}`;
}

/** One text whose letters each have a color. It breaks into lines and is read out like any other text. */
export function LetterText({ text, colorAt, ...props }: TextProps & { text: string; colorAt: (index: number, count: number) => string }) {
  const letters = [...text];
  return (
    <Text aria-label={text} {...props}>
      {letters.map((letter, i) => (
        <Text key={i} style={{ color: colorAt(i, letters.length) }}>
          {letter}
        </Text>
      ))}
    </Text>
  );
}
