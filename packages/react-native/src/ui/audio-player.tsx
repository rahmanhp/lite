import { MusicNoteStrokeIcon, PauseSolidIcon, PlaySolidIcon } from "@liteds/icons-react-native";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useState, type ReactNode } from "react";
import { fill } from "@/lib/fill";
import { formatTime } from "@/lib/format";
import { MEDIA_LABELS, onlyOne, SeekBar, SKIP, SpeedMenu } from "@/lib/media";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { Text } from "./text";

export type AudioPlayerProps = Omit<BoxProps, "children" | "size"> & {
  /** The address of the file, or `require("./sound.mp3")`. */
  src: string | number;
  title: string;
  /** Who made it, or the name of the show. */
  artist?: string;
  /** A picture. Without one there is a note. */
  cover?: ReactNode;
  /** The shape of the sound, from 0 to 1, drawn in place of the bar. */
  peaks?: readonly number[];
  /** `compact` is one row, for a voice message or a list. */
  size?: "default" | "compact";
  labels?: Partial<typeof MEDIA_LABELS>;
};

/** Plays a sound file: an episode, a song or a voice message. Starting one stops the others. It needs `expo-audio`. */
export function AudioPlayer({ src, title, artist, cover, peaks, size = "default", labels, ...props }: AudioPlayerProps) {
  const l = { ...MEDIA_LABELS, ...labels };
  const player = useAudioPlayer(src);
  const { playing, currentTime, duration, error, didJustFinish } = useAudioPlayerStatus(player);
  const [rate, setRate] = useState(1);
  const total = Number.isFinite(duration) ? duration : 0;
  const seek = (seconds: number) => void player.seekTo(Math.min(total, Math.max(0, seconds)));
  const toggle = () => {
    if (playing) return player.pause();
    // At the end it starts again.
    if (didJustFinish || (total > 0 && currentTime >= total - 0.1)) seek(0);
    onlyOne(player);
    player.play();
  };
  const button = (side: number) => (
    <Pressable size={side} align="center" justify="center" radius="full" bg="primary" pressedBg="primaryHover" aria-label={playing ? l.pause : l.play} disabled={Boolean(error)} onPress={toggle}>
      {playing ? <PauseSolidIcon size={side * 0.45} color="#ffffff" /> : <PlaySolidIcon size={side * 0.45} color="#ffffff" />}
    </Pressable>
  );
  const bar = <SeekBar at={currentTime} total={total} onSeek={seek} labels={l} peaks={peaks} />;
  const time = (seconds: number) => (
    <Text variant="caption" color="fgMuted" tabular>
      {formatTime(seconds)}
    </Text>
  );
  const problem = error && (
    <Text variant="caption" color="danger" role="alert">
      {l.error}
    </Text>
  );
  if (size === "compact") {
    return (
      <Box row align="center" gap={3} p={2} pr={4} radius="card" border role="group" aria-label={title} {...props}>
        {button(44)}
        <Box flex>{problem || bar}</Box>
        {time(playing || currentTime > 0 ? currentTime : total)}
      </Box>
    );
  }
  return (
    <Box gap={2} p={4} radius="card" border role="group" aria-label={title} {...props}>
      <Box row align="center" gap={3}>
        {cover ?? (
          <Tile size={56} iconSize={24} color="link" bg="primarySubtle">
            <MusicNoteStrokeIcon />
          </Tile>
        )}
        <Box flex>
          <Text weight="semibold" truncate>
            {title}
          </Text>
          {artist && (
            <Text variant="small" color="fgMuted" truncate>
              {artist}
            </Text>
          )}
        </Box>
      </Box>
      {problem || (
        <Box>
          {bar}
          <Box row justify="between">
            {time(currentTime)}
            {time(total)}
          </Box>
        </Box>
      )}
      <Box row align="center" justify="between">
        <Box w={56} />
        <Box row align="center" gap={3}>
          <IconButton aria-label={fill(l.back, { seconds: SKIP })} onPress={() => seek(currentTime - SKIP)}>
            <Text variant="small" weight="medium" tabular>{`−${SKIP}`}</Text>
          </IconButton>
          {button(56)}
          <IconButton aria-label={fill(l.forward, { seconds: SKIP })} onPress={() => seek(currentTime + SKIP)}>
            <Text variant="small" weight="medium" tabular>{`+${SKIP}`}</Text>
          </IconButton>
        </Box>
        <Box w={56} align="end">
          <SpeedMenu
            rate={rate}
            labels={l}
            onRate={(next) => {
              setRate(next);
              player.setPlaybackRate(next);
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
