import { useEffect, useRef, useState, type ComponentRef } from "react";
import type { View } from "react-native";
import { useSeen } from "@/lib/effects";
import { useColors, useStill } from "@/lib/theme";
import { Box } from "./box";
import { Text, type TextProps } from "./text";

export type TypewriterProps = Omit<TextProps, "children"> & {
  /** The words or sentences it types, one after the other. */
  words: string[];
  /** Text in front of them that stays, such as "Lite is made for ". */
  before?: string;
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
export function Typewriter({ words, before = "", speed = 70, pause = 1800, loop = true, hideCursor = false, style, ...look }: TypewriterProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const seen = useSeen(ref);
  const still = useStill();
  const colors = useColors();
  const [{ word, length, erasing }, setState] = useState({ word: 0, length: 0, erasing: false });
  const [lit, setLit] = useState(true);
  const text = words[word % words.length] ?? "";
  const last = !loop && word >= words.length - 1;
  const full = length >= text.length;
  const ended = full && !erasing && (last || words.length < 2);

  useEffect(() => {
    if (!seen || still || ended) return;
    const timer = setTimeout(
      () => {
        if (!erasing && !full) setState({ word, length: length + 1, erasing });
        else if (length > 0) setState({ word, length: length - 1, erasing: true });
        else setState({ word: (word + 1) % words.length, length: 0, erasing: false });
      },
      erasing ? speed / 2 : full ? pause : speed,
    );
    return () => clearTimeout(timer);
  }, [seen, still, ended, erasing, full, length, word, words.length, speed, pause]);

  // The cursor only blinks while nothing is typed.
  const blinks = full && !erasing && !still && !hideCursor;
  useEffect(() => {
    if (!blinks) return;
    const timer = setInterval(() => setLit((now) => !now), 530);
    return () => {
      clearInterval(timer);
      setLit(true);
    };
  }, [blinks]);

  return (
    <Box ref={ref} accessible aria-label={before + words.join(", ")} style={style as object}>
      <Text {...look}>
        {before}
        {still ? words[0] : text.slice(0, length)}
        {/* Keeps the height of the line while nothing is typed. */}
        {"\u200b"}
        {!hideCursor && <Text style={{ color: lit ? colors.link : "transparent" }}>|</Text>}
      </Text>
    </Box>
  );
}
