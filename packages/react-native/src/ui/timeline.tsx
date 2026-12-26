import { Children, createContext, useContext, type ReactNode } from "react";
import { content } from "@/lib/content";
import { TONES, type DataTone } from "@/lib/data";
import { useColors } from "@/lib/theme";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { Text } from "./text";

const PlaceContext = createContext<{ last: boolean; split: boolean }>({ last: false, split: false });

export type TimelineProps = BoxProps & {
  /** `split` puts the time to the left of the line. */
  layout?: "stacked" | "split";
};

/** What happened, in order, along one line: the steps of an order, the history of a company, a schedule. */
export function Timeline({ layout = "stacked", children, ...props }: TimelineProps) {
  const items = Children.toArray(children);
  return (
    <Box role="list" {...props}>
      {items.map((item, i) => (
        <PlaceContext.Provider key={i} value={{ last: i === items.length - 1, split: layout === "split" }}>
          {item}
        </PlaceContext.Provider>
      ))}
    </Box>
  );
}

export type TimelineItemProps = BoxProps & {
  title: ReactNode;
  /** When it happened, as people read it: "9:41 AM", "12 Dec". */
  time?: string;
  /** An icon in a circle. Without one, the item gets a dot. */
  icon?: ReactNode;
  tone?: DataTone;
  /** `current` is where things are now, `upcoming` has not happened: its line is dashed. */
  state?: "done" | "current" | "upcoming";
};

export function TimelineItem({ title, time, icon, tone = "neutral", state = "done", children, ...props }: TimelineItemProps) {
  const colors = useColors();
  const { last, split } = useContext(PlaceContext);
  const { bg, solid } = TONES[state === "current" && tone === "neutral" ? "blue" : tone];
  const upcoming = state === "upcoming";
  const when = time && (
    <Text variant="caption" color="fgMuted" tabular align={split ? "right" : "left"}>
      {time}
    </Text>
  );
  const ring = state === "current" ? { borderWidth: 3, borderColor: colors[solid as "link"], backgroundColor: colors.bg } : { borderWidth: 1.5, borderColor: colors.fgMuted, backgroundColor: colors.bg };
  return (
    <Box row gap={3} role="listitem" aria-current={state === "current" ? "step" : undefined} {...props}>
      {split && (
        <Box w={72} style={{ paddingTop: icon ? 8 : 3 }}>
          {when}
        </Box>
      )}
      <Box align="center" w={icon ? 32 : 14}>
        {icon ? (
          <Tile size={32} iconSize={18} radius="full" color={upcoming ? "fgMuted" : solid} bg={upcoming ? "muted" : bg}>
            {icon}
          </Tile>
        ) : (
          <Box size={state === "current" ? 14 : 10} my={state === "current" ? 1 : 1.5} radius="full" style={state === "done" ? { backgroundColor: colors[solid as "link"] } : ring} />
        )}
        {!last && <Box flex mt={1} style={{ width: 0, borderLeftWidth: 1.5, borderStyle: upcoming ? "dashed" : "solid", borderColor: colors.line }} />}
      </Box>
      <Box flex gap={0.5} pb={last ? 0 : 6} style={{ paddingTop: icon ? 5 : 0 }}>
        {content(title, { variant: "body", weight: "medium" }, upcoming ? colors.fgMuted : colors.fg)}
        {!split && when}
        {content(children, { variant: "small" }, colors.fgMuted)}
      </Box>
    </Box>
  );
}
