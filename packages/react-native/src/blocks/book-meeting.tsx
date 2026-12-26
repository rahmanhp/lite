import {
  ArrowLeftStrokeIcon,
  CheckCircleStrokeIcon,
  ClockStrokeIcon,
  GlobeStrokeIcon,
  VideoCameraStrokeIcon,
} from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TagInput } from "@/components/ui/tag-input";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";

/** Example content: replace it with your own. */
const content = {
  host: "Ana Putri",
  initials: "AP",
  title: "Meet the design team",
  text: "Show us what you are working on, and we help you with the next step.",
  facts: ["30 minutes", "Video call", "Jakarta time, GMT+7"],
  pick: "Pick a time",
  /** The example starts on this day, so it looks the same every day. Use `new Date()` instead. */
  today: new Date(2027, 0, 11),
  start: new Date(2027, 0, 14),
  times: ["9:00", "9:30", "10:30", "13:00", "14:30", "16:00"],
  /** Taken on Fridays. */
  taken: ["9:00", "13:00"],
  back: "Other time",
  name: "Your name",
  email: "Email",
  guests: "Guests",
  guestsHint: "Email addresses, press Enter after each.",
  notes: "What do you want to talk about?",
  book: "Book this time",
  booked: "It is in the calendar",
  bookedText: (email: string) => `The invitation is on its way to ${email}.`,
  change: "Change the time",
};
const ICONS = [ClockStrokeIcon, VideoCameraStrokeIcon, GlobeStrokeIcon];
const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

/** Book a meeting in two steps: a day with its free times, then who comes. Weekends and past days are off. */
export function BookMeeting() {
  const [date, setDate] = useState(content.start);
  const [time, setTime] = useState<string | null>(null);
  const [booked, setBooked] = useState("");
  const times = content.times.filter((option) => date.getDay() !== 5 || !content.taken.includes(option));
  const reset = () => {
    setTime(null);
    setBooked("");
  };
  return (
    <Box w="100%" maxW={960}>
      <Box radius="card" border bg="bg">
        <Box gap={4} borderBottom p={4}>
          <Box row align="center" gap={2}>
            <Avatar size={32}>
              <AvatarFallback>{content.initials}</AvatarFallback>
            </Avatar>
            <Text variant="small" color="fgMuted">
              {content.host}
            </Text>
          </Box>
          <Box>
            <Text variant="h5">{content.title}</Text>
            <Text variant="small" color="fgMuted" style={{ marginTop: 4 }}>
              {content.text}
            </Text>
          </Box>
          <Box row wrap gapX={5} gapY={2}>
            {content.facts.map((fact, i) => {
              const Glyph = ICONS[i];
              return (
                <Box key={fact} row align="center" gap={2} shrink>
                  <Icon as={Glyph} size={16} color="fgMuted" />
                  <Text variant="small" color="fgMuted">
                    {fact}
                  </Text>
                </Box>
              );
            })}
          </Box>
        </Box>
        {booked ? (
          <Box align="center" justify="center" gap={2} px={6} py={16} aria-live="polite">
            <Icon as={CheckCircleStrokeIcon} size={40} color="success" />
            <Text align="center" variant="h5">
              {content.booked}
            </Text>
            <Text align="center" variant="small" weight="medium">
              {day.format(date)}, {time}
            </Text>
            <Text align="center" variant="small" color="fgMuted">
              {content.bookedText(booked)}
            </Text>
            <Button mt={2} size="sm" variant="ghost" onPress={reset}>
              {content.change}
            </Button>
          </Box>
        ) : time ? (
          <Box gap={4} p={4}>
            <Box row wrap align="center" justify="between" gap={2}>
              <Text variant="small" weight="semibold" role="heading">
                {day.format(date)}, {time}
              </Text>
              <Button size="sm" variant="ghost" onPress={reset}>
                <ArrowLeftStrokeIcon />
                {content.back}
              </Button>
            </Box>
            <Box gap={4}>
              <Box gap={1.5}>
                <Label>{content.name}</Label>
                <Input autoComplete="name" />
              </Box>
              <Box gap={1.5}>
                <Label>{content.email}</Label>
                <Input keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
              </Box>
            </Box>
            <Box gap={1.5}>
              <Label>{content.guests}</Label>
              <TagInput pattern="[^@ ]+@[^@ ]+\\.[^@ ]+" />
              <Text variant="caption" color="fgMuted">
                {content.guestsHint}
              </Text>
            </Box>
            <Box gap={1.5}>
              <Label>{content.notes}</Label>
              <Textarea rows={3} />
            </Box>
            <Button
              self="end"
              onPress={() => {
                setBooked(String(new FormData(event.currentTarget).get("email")));
              }}
            >
              {content.book}
            </Button>
          </Box>
        ) : (
          <Box gap={6} p={4}>
            <Calendar
              mode="single"
              today={content.today}
              defaultMonth={content.start}
              selected={date}
              onSelect={setDate}
              disabled={[{ before: content.today }, { dayOfWeek: [0, 6] }]} /* TODO(port): justify-self-center */
            />
            <Box gap={3}>
              <Box>
                <Text variant="small" weight="semibold" role="heading">
                  {content.pick}
                </Text>
                <Text variant="caption" color="fgMuted" aria-live="polite">
                  {day.format(date)}
                </Text>
              </Box>
              <Box cols={2} gap={2}>
                {times.map((option) => (
                  <Box key={option} row>
                    <Button flex size="sm" variant="secondary" onPress={() => setTime(option)}>
                      {option}
                    </Button>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
