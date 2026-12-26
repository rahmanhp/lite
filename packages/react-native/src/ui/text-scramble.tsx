import { useEffect, useRef, useState, type ComponentRef } from "react";
import type { View } from "react-native";
import { useSeen } from "@/lib/effects";
import { useStill } from "@/lib/theme";
import { Box } from "./box";
import { Text, type TextProps } from "./text";

const LETTERS = "abcdefghijklmnopqrstuvwxyz0123456789#%&*+=";

export type TextScrambleProps = Omit<TextProps, "children"> & {
  /** A new text starts it again. */
  children: string;
  /** Milliseconds until every letter is right. */
  duration?: number;
  /** The signs it picks from. */
  letters?: string;
};

const JUSTIFY = { left: "start", center: "center", right: "end" } as const;

/**
 * Text whose letters roll through random signs until they are right, from left to right. Every letter keeps its own
 * width, so nothing around it moves.
 */
export function TextScramble({ children, duration = 900, letters = LETTERS, align = "left", style, ...look }: TextScrambleProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const seen = useSeen(ref);
  const still = useStill();
  /** How many letters are right; `null` when nothing rolls. */
  const [right, setRight] = useState<number | null>(null);

  useEffect(() => {
    if (!seen || still) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const done = (Date.now() - start) / duration;
      if (done >= 1) clearInterval(timer);
      setRight(done >= 1 ? null : Math.floor(done * children.length));
    }, 50);
    return () => {
      clearInterval(timer);
      setRight(null);
    };
  }, [seen, still, children, duration]);

  // Words and the spaces between them, each with its place in the text, so that words never break.
  const parts = children.split(/(?<=\s)/).map((word, w, all) => ({ word, from: all.slice(0, w).join("").length }));
  return (
    <Box ref={ref} row wrap justify={JUSTIFY[align]} accessible aria-label={children} style={style as object}>
      {parts.map(({ word, from }, w) => (
        <Box key={w} row>
          {[...word].map((letter, i) => {
            const rolls = right !== null && from + i >= right && /\S/.test(letter);
            return (
              <Box key={i}>
                <Text {...look} role="presentation" style={rolls && { opacity: 0 }}>
                  {letter}
                </Text>
                {rolls && (
                  <Box align="center" style={{ position: "absolute", top: 0, left: -12, right: -12 }}>
                    <Text {...look} role="presentation" color="fgMuted">
                      {letters[Math.floor(Math.random() * letters.length)]}
                    </Text>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}
