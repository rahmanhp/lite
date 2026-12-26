import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Bar } from "./progress";
import { Text } from "./text";

const LABELS = { of: "{used} of {limit}", left: "{left} left", full: "Limit reached", over: "{over} over the limit" };

/** One part of the bar. */
export type UsagePart = { label: string; value: number };
export type UsageMeterProps = Omit<BoxProps, "children"> & {
  /** What is counted, such as "Storage". */
  label: string;
  used: number;
  limit: number;
  /** Writes a number the way people read it: ``(n) => `${n} GB` ``. */
  format?: (value: number) => string;
  /** What the use is made of. The bar shows the parts, with a legend under it. */
  parts?: readonly UsagePart[];
  /** From here on, a share of the limit from 0 to 1, the bar turns to the warning color. */
  warnAt?: number;
  /** A line at the bottom, such as when the count starts again. */
  note?: ReactNode;
  /** A small button or link next to the note, such as "Upgrade". */
  action?: ReactNode;
  labels?: Partial<typeof LABELS>;
};
const PARTS = ["primary", "info", "success", "warning", "fgMuted"] as const;

/** How much of a plan is used up. The color changes near the limit, and the words say the same, so nobody has to read the color. */
export function UsageMeter({ label, used, limit, format = (value) => value.toLocaleString("en-US"), parts, warnAt = 0.8, note, action, labels, ...props }: UsageMeterProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const share = limit > 0 ? used / limit : 1;
  const tone = share >= 1 ? "danger" : share >= warnAt ? "warning" : "primary";
  const rest = used > limit ? fill(l.over, { over: format(used - limit) }) : used === limit ? l.full : fill(l.left, { left: format(limit - used) });
  const of = fill(l.of, { used: format(used), limit: format(limit) });
  return (
    <Box gap={2} {...props}>
      <Box gap={2} accessible role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(used, limit)} aria-valuetext={`${of}, ${rest}`}>
        <Box row align="baseline" justify="between" gap={3}>
          <Text variant="small" weight="medium">
            {label}
          </Text>
          <Text variant="small" color="fgMuted" tabular>
            {of}
          </Text>
        </Box>
        {parts && share < 1 ? (
          <Box row h={8} gap={0.5} radius="full" bg="muted" style={{ overflow: "hidden" }}>
            {parts.map((part, i) => (
              <Box key={part.label} h={8} bg={PARTS[i % PARTS.length]} style={{ width: `${(part.value / limit) * 100}%` }} />
            ))}
          </Box>
        ) : (
          <Bar value={share * 100} height={8} color={tone} />
        )}
        <Text variant="caption" weight={tone === "primary" ? "regular" : "medium"} color={tone === "primary" ? "fgMuted" : tone} tabular>
          {rest}
        </Text>
      </Box>
      {parts && (
        <Box row wrap gapX={4} gapY={1}>
          {parts.map((part, i) => (
            <Box key={part.label} row align="center" gap={1.5} accessible>
              <Box size={8} radius="full" bg={PARTS[i % PARTS.length]} />
              <Text variant="caption">{part.label}</Text>
              <Text variant="caption" color="fgMuted" tabular>
                {format(part.value)}
              </Text>
            </Box>
          ))}
        </Box>
      )}
      {(note || action) && (
        <Box row align="center" justify="between" gap={3}>
          <Box flex>{content(note, { variant: "caption" }, colors.fgMuted)}</Box>
          {action}
        </Box>
      )}
    </Box>
  );
}
