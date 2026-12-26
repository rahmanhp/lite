import { ArrowDownStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { ScrollView } from "react-native";
import { Blink } from "@/lib/blink";
import { Enter } from "@/lib/enter";
import { formatTime } from "@/lib/format";
import { useColors, useStill } from "@/lib/theme";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  transcript: "Transcript",
  /** Goes back to the words that are playing. */
  follow: "Back to now",
  play: (time: string) => `Play from ${time}`,
};

export type TranscriptSegment = {
  id: string;
  speaker: string;
  /** Seconds from the start of the recording. */
  start: number;
  end: number;
  text: string;
  /** Still being heard: the words can change. */
  interim?: boolean;
};
export type TranscriptProps = Omit<BoxProps, "children"> & {
  segments: TranscriptSegment[];
  /** Where the recording is, in seconds. Lights up the words up to here. Leave it out for a live transcript. */
  time?: number;
  /** Makes every segment a button that plays from there. */
  onSeek?: (time: number) => void;
  labels?: Partial<typeof LABELS>;
};

const TONES = [
  ["primarySubtle", "link"],
  ["successSubtle", "success"],
  ["warningSubtle", "warning"],
  ["infoSubtle", "info"],
] as const;

/** Without times per word, each word takes as long as its share of the letters. */
function Words({ segment, time }: { segment: TranscriptSegment; time: number }) {
  const said = ((time - segment.start) / Math.max(0.1, segment.end - segment.start)) * segment.text.length;
  const space = segment.text.indexOf(" ", Math.max(0, said));
  const cut = said <= 0 ? 0 : space < 0 ? segment.text.length : space;
  return (
    <>
      <Text color="fg">{segment.text.slice(0, cut)}</Text>
      <Text color="fgMuted">{segment.text.slice(cut)}</Text>
    </>
  );
}

/** Who said what and when. It follows a recording or a live talk, until people scroll by themselves. */
export function Transcript({ segments, time, onSeek, labels, style, ...props }: TranscriptProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const still = useStill();
  const view = useRef<ComponentRef<typeof ScrollView>>(null);
  const places = useRef(new Map<string, { y: number; height: number }>());
  const height = useRef(0);
  const [following, setFollowing] = useState(true);
  const live = time === undefined;
  const speakers = [...new Set(segments.map((segment) => segment.speaker))];
  const now = live ? segments[segments.length - 1] : (segments.filter((segment) => segment.start <= time).pop() ?? segments[0]);
  const id = now?.id;
  useEffect(() => {
    const place = id === undefined ? undefined : places.current.get(id);
    if (following && !live && place) view.current?.scrollTo({ y: Math.max(0, place.y - (height.current - place.height) / 2), animated: !still });
  }, [id, following, live, still]);
  return (
    <Box radius="card" border bg="bg" style={[{ overflow: "hidden", maxHeight: 360 }, style]} {...props}>
      <ScrollView
        ref={view}
        nestedScrollEnabled
        role={live ? "log" : undefined}
        aria-label={l.transcript}
        contentContainerStyle={{ padding: 8 }}
        onLayout={(event) => (height.current = event.nativeEvent.layout.height)}
        onScrollBeginDrag={() => setFollowing(false)}
        onContentSizeChange={() => live && following && view.current?.scrollToEnd({ animated: !still })}
      >
        {segments.map((segment, i) => {
          const first = segments[i - 1]?.speaker !== segment.speaker;
          const playing = !live && segment.id === id;
          const [bg, color] = TONES[speakers.indexOf(segment.speaker) % TONES.length]!;
          return (
            <Box key={segment.id} row gap={2} mt={first && i > 0 ? 3 : 0} onLayout={({ nativeEvent: { layout } }) => places.current.set(segment.id, layout)}>
              {first ? (
                <Tile size={28} radius="full" bg={bg} color={color} style={{ marginTop: 4 }}>
                  {segment.speaker.charAt(0).toUpperCase()}
                </Tile>
              ) : (
                <Box w={28} />
              )}
              <Box flex>
                {first && (
                  <Text variant="caption" weight="medium" style={{ paddingHorizontal: 8, paddingTop: 4 }}>
                    {segment.speaker}
                  </Text>
                )}
                <Pressable
                  row
                  gap={3}
                  px={2}
                  py={1.5}
                  radius="md"
                  pressedBg="muted"
                  bg={playing ? "surface" : undefined}
                  hitSlop={0}
                  inert={!onSeek}
                  accessible
                  aria-selected={playing || undefined}
                  accessibilityHint={onSeek && l.play(formatTime(segment.start))}
                  onPress={() => {
                    onSeek?.(segment.start);
                    setFollowing(true);
                  }}
                >
                  <Box row wrap flex align="center" gap={1}>
                    <Text variant="small" color={segment.interim || (!live && segment.start > time) ? "fgMuted" : "fg"}>
                      {playing ? <Words segment={segment} time={time} /> : segment.text}
                    </Text>
                    {segment.interim && <Blink style={{ width: 2, height: 14, backgroundColor: colors.link }} />}
                  </Box>
                  <Text variant="caption" color="fgMuted" tabular style={{ paddingTop: 2, flexShrink: 0 }}>
                    {formatTime(segment.start)}
                  </Text>
                </Pressable>
              </Box>
            </Box>
          );
        })}
      </ScrollView>
      {!following && (
        <Enter pop style={{ position: "absolute", bottom: 12, alignSelf: "center" }}>
          <Button
            size="sm"
            variant="secondary"
            radius="full"
            style={{ boxShadow: shadow.md }}
            onPress={() => {
              setFollowing(true);
              if (live) view.current?.scrollToEnd({ animated: !still });
            }}
          >
            <ArrowDownStrokeIcon />
            {l.follow}
          </Button>
        </Enter>
      )}
    </Box>
  );
}
