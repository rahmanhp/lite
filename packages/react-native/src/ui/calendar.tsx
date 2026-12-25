import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { useControlled } from "@/lib/controlled";
import { addMonths, dayKey, monthGrid, sameDay, startOfMonth } from "@/lib/dates";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Text } from "./text";

export type DateRange = { from: Date | undefined; to?: Date };
const LABELS = { previous: "Previous month", next: "Next month", month: "Month", year: "Year", today: "today" };

export type CalendarProps = Omit<BoxProps, "children"> & {
  /** Days that can't be chosen. */
  disabled?: (date: Date) => boolean;
  /** The month on the screen. */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: number;
  /** `dropdown` has menus for the month and the year, for dates far away such as a birthday. */
  captionLayout?: "label" | "dropdown";
  /** The years in the menu: 100 back and 10 ahead unless you say otherwise. */
  startMonth?: Date;
  endMonth?: Date;
  locale?: string;
  labels?: Partial<typeof LABELS>;
} & (
    | { mode?: "single"; selected?: Date; onSelect?: (date: Date | undefined) => void }
    | { mode: "multiple"; selected?: Date[]; onSelect?: (dates: Date[]) => void }
    | { mode: "range"; selected?: DateRange; onSelect?: (range: DateRange | undefined) => void }
  );

/** A month of days to choose from. */
export function Calendar(props: CalendarProps) {
  const { disabled, month, defaultMonth, onMonthChange, weekStartsOn = 0, captionLayout = "label", startMonth, endMonth, locale, labels, mode: _mode, selected: _selected, onSelect: _onSelect, ...box } = props;
  const words = { ...LABELS, ...labels };
  const [today] = useState(() => new Date());
  const [shown, setShown] = useControlled(month, startOfMonth(defaultMonth ?? today), onMonthChange);
  const weeks = monthGrid(shown, weekStartsOn);
  const say = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options).format(date);
  const years = { from: startMonth?.getFullYear() ?? today.getFullYear() - 100, to: endMonth?.getFullYear() ?? today.getFullYear() + 10 };

  const state = (day: Date) => {
    if (props.mode === "range") {
      const { from, to } = props.selected ?? { from: undefined };
      const start = from !== undefined && sameDay(day, from);
      const end = to !== undefined && sameDay(day, to);
      const between = from !== undefined && to !== undefined && day > from && day < to && !start && !end;
      return { chosen: start || end, start: start && to !== undefined && !sameDay(from, to), end: end && !start, between };
    }
    const chosen = props.mode === "multiple" ? (props.selected ?? []).some((date) => sameDay(date, day)) : props.selected !== undefined && sameDay(props.selected, day);
    return { chosen, start: false, end: false, between: false };
  };
  const press = (day: Date) => {
    if (props.mode === "range") {
      const { from, to } = props.selected ?? { from: undefined };
      if (!from || to) props.onSelect?.({ from: day });
      else props.onSelect?.(day < from ? { from: day, to: from } : { from, to: day });
    } else if (props.mode === "multiple") {
      const now = props.selected ?? [];
      props.onSelect?.(now.some((date) => sameDay(date, day)) ? now.filter((date) => !sameDay(date, day)) : [...now, day]);
    } else props.onSelect?.(props.selected && sameDay(props.selected, day) ? undefined : day);
  };

  return (
    <Box gap={1} style={{ width: 308 }} {...box}>
      <Box row align="center" justify="between" gap={1}>
        <IconButton size="sm" aria-label={words.previous} color="fgMuted" onPress={() => setShown(addMonths(shown, -1))}>
          <ChevronLeftStrokeIcon />
        </IconButton>
        {captionLayout === "label" ? (
          <Text variant="small" weight="semibold" aria-live="polite">
            {say(shown, { month: "long", year: "numeric" })}
          </Text>
        ) : (
          <Box row flex gap={2}>
            <Box flex>
              <Select value={String(shown.getMonth())} onValueChange={(next) => setShown(new Date(shown.getFullYear(), Number(next), 1))}>
                <SelectTrigger size="sm" aria-label={words.month}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i} value={String(i)}>
                      {say(new Date(2026, i, 1), { month: "long" })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Box>
            <Box w={92}>
              <Select value={String(shown.getFullYear())} onValueChange={(next) => setShown(new Date(Number(next), shown.getMonth(), 1))}>
                <SelectTrigger size="sm" aria-label={words.year}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: years.to - years.from + 1 }, (_, i) => (
                    <SelectItem key={i} value={String(years.to - i)}>
                      {String(years.to - i)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Box>
          </Box>
        )}
        <IconButton size="sm" aria-label={words.next} color="fgMuted" onPress={() => setShown(addMonths(shown, 1))}>
          <ChevronRightStrokeIcon />
        </IconButton>
      </Box>
      <Box row aria-hidden>
        {weeks[0]!.map((day) => (
          <Box key={day.getDay()} flex align="center" justify="center" h={32}>
            <Text variant="caption" color="fgMuted">
              {say(day, { weekday: "narrow" })}
            </Text>
          </Box>
        ))}
      </Box>
      {weeks.map((week) => (
        <Box row key={dayKey(week[0]!)}>
          {week.map((day) => {
            const { chosen, start, end, between } = state(day);
            const outside = day.getMonth() !== shown.getMonth();
            const now = sameDay(day, today);
            return (
              <Box key={dayKey(day)} flex h={42} justify="center">
                {(between || start || end) && (
                  <Box bg="primarySubtle" h={40} style={{ position: "absolute", left: start ? "50%" : 0, right: end ? "50%" : 0 }} />
                )}
                <Pressable
                  align="center"
                  justify="center"
                  self="center"
                  size={40}
                  radius="full"
                  hitSlop={2}
                  bg={chosen ? "primary" : undefined}
                  pressedBg={chosen ? "primaryHover" : "muted"}
                  aria-label={`${say(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${now ? `, ${words.today}` : ""}`}
                  aria-selected={chosen || between}
                  disabled={disabled?.(day)}
                  onPress={() => press(day)}
                >
                  <Text variant="small" tabular weight={now ? "semibold" : "regular"} color={chosen ? "primaryFg" : outside ? "fgSubtle" : now ? "link" : "fg"} allowFontScaling={false}>
                    {day.getDate()}
                  </Text>
                </Pressable>
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}
