import { useEffect, useRef, useState } from "react";
import { useAnnounce } from "@/lib/announce";
import { Enter } from "@/lib/enter";
import { Box, type BoxProps } from "./box";
import { Text } from "./text";

const LABELS = {
  days: ["day", "days"],
  hours: ["hour", "hours"],
  minutes: ["minute", "minutes"],
  seconds: ["second", "seconds"],
  ended: "Time is up",
} as const;
type Unit = "days" | "hours" | "minutes" | "seconds";
const SECONDS: Record<Unit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

export type CountdownProps = Omit<BoxProps, "children"> & {
  /** The moment it counts down to. */
  to: Date | number | string;
  /** The units to show, from big to small. The first one takes what is left above it. */
  units?: readonly Unit[];
  /** Big numbers in boxes with their names under them, or one line such as 04:32. */
  variant?: "boxes" | "inline";
  /** Called once when it gets to zero. */
  onEnd?: () => void;
  labels?: Partial<Record<Unit, readonly [one: string, many: string]> & { ended: string }>;
};

/** A number whose digits roll in when they change. */
function Digits({ text, big }: { text: string; big: boolean }) {
  return (
    <Box row>
      {text.split("").map((digit, i) => (
        <Enter key={`${i}-${digit}`} distance={big ? 10 : 5}>
          <Text variant={big ? "h2" : "body"} weight={big ? "semibold" : "medium"} role="none" tabular>
            {digit}
          </Text>
        </Enter>
      ))}
    </Box>
  );
}

/** The time left until a moment: a launch, the end of a sale, or a code that runs out. */
export function Countdown({ to, units = ["days", "hours", "minutes", "seconds"], variant = "boxes", onEnd, labels, ...props }: CountdownProps) {
  const l = { ...LABELS, ...labels };
  const end = new Date(to).getTime();
  const secondsLeft = () => Math.max(0, Math.ceil((end - Date.now()) / 1000));
  const [left, setLeft] = useState(secondsLeft);
  const ended = useRef(onEnd);
  ended.current = onEnd;
  useEffect(() => {
    setLeft(secondsLeft());
    if (secondsLeft() === 0) return;
    const timer = setInterval(() => {
      const now = secondsLeft();
      setLeft(now);
      if (now > 0) return;
      clearInterval(timer);
      ended.current?.();
    }, 1000);
    return () => clearInterval(timer);
  }, [end]);
  useAnnounce(left === 0 ? l.ended : undefined);
  let rest = left;
  const shown = units.map((unit) => {
    const value = Math.floor(rest / SECONDS[unit]);
    rest -= value * SECONDS[unit];
    return { unit, value, name: l[unit][value === 1 ? 0 : 1], text: String(value).padStart(2, "0") };
  });
  const words = left === 0 ? l.ended : shown.map(({ value, name }) => `${value} ${name}`).join(", ");
  const boxes = variant === "boxes";
  return (
    <Box row self="start" align="center" gap={boxes ? 2 : 0} accessible role="timer" aria-label={words} {...props}>
      {shown.map(({ unit, name, text }, i) =>
        boxes ? (
          <Box key={unit} align="center" gap={1} px={3} py={2.5} radius="card" border bg="bg" style={{ minWidth: 72 }}>
            <Digits text={text} big />
            <Text variant="caption" color="fgMuted">
              {name}
            </Text>
          </Box>
        ) : (
          <Box key={unit} row>
            {i > 0 && (
              <Text weight="medium" color="fgMuted">
                :
              </Text>
            )}
            <Digits text={text} big={false} />
          </Box>
        ),
      )}
    </Box>
  );
}
