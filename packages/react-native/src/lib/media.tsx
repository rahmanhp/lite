import { useState } from "react";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Box } from "@/components/ui/box";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { fill } from "./fill";
import { formatTime } from "./format";
import type { Color } from "./theme";

export const MEDIA_LABELS = {
  play: "Play",
  pause: "Pause",
  back: "Back {seconds} seconds",
  forward: "Forward {seconds} seconds",
  seek: "Position",
  position: "{at} of {total}",
  mute: "Mute",
  unmute: "Unmute",
  speed: "Speed, {rate}×",
  error: "This file can't be played.",
};
export type MediaLabels = typeof MEDIA_LABELS;
/** Seconds of the back and forward buttons. */
export const SKIP = 10;

export type SeekBarProps = {
  at: number;
  total: number;
  onSeek: (seconds: number) => void;
  labels: MediaLabels;
  /** The shape of the sound, from 0 to 1, in place of the bar. */
  peaks?: readonly number[];
  color?: Color;
  track?: Color;
};

/** Where the media is, with a finger to go elsewhere. Screen readers go by ten seconds. */
export function SeekBar({ at, total, onSeek, labels, peaks, color = "primary", track = "muted" }: SeekBarProps) {
  const [width, setWidth] = useState(1);
  /** The share under the finger: the sound jumps when it lets go. */
  const [held, setHeld] = useState<number | null>(null);
  const share = held ?? (total > 0 ? Math.min(1, at / total) : 0);
  const shareOf = (x: number) => Math.min(1, Math.max(0, x / width));
  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .failOffsetY([-16, 16])
    .onBegin((event) => setHeld(shareOf(event.x)))
    .onUpdate((event) => setHeld(shareOf(event.x)))
    .onFinalize((event) => {
      if (total > 0) onSeek(shareOf(event.x) * total);
      setHeld(null);
    });
  const seconds = share * total;
  const step = (by: number) => onSeek(Math.min(total, Math.max(0, at + by)));
  return (
    <GestureDetector gesture={pan}>
      <Box
        h={peaks ? 44 : 32}
        justify="center"
        accessible
        role="slider"
        aria-label={labels.seek}
        aria-valuemin={0}
        aria-valuemax={Math.round(total)}
        aria-valuenow={Math.round(seconds)}
        aria-valuetext={fill(labels.position, { at: formatTime(seconds), total: formatTime(total) })}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => step(event.nativeEvent.actionName === "increment" ? SKIP : -SKIP)}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {peaks ? (
          <Box row align="center" h={36} gap={0.5}>
            {peaks.map((peak, i) => (
              <Box key={i} flex radius="full" bg={(i + 0.5) / peaks.length <= share ? color : track} style={{ height: `${Math.max(8, peak * 100)}%` }} />
            ))}
          </Box>
        ) : (
          <>
            <Box h={4} radius="full" bg={track} style={{ overflow: "hidden" }}>
              <Box h={4} bg={color} style={{ width: `${share * 100}%` }} />
            </Box>
            <Box size={held === null ? 12 : 16} radius="full" bg={color} style={{ position: "absolute", left: `${share * 100}%`, marginLeft: held === null ? -6 : -8 }} />
          </>
        )}
      </Box>
    </GestureDetector>
  );
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

/** How fast it plays, in a menu. */
export function SpeedMenu({ rate, onRate, labels, color = "fg" }: { rate: number; onRate: (rate: number) => void; labels: MediaLabels; color?: Color }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Pressable h={36} px={2} justify="center" radius="md" aria-label={fill(labels.speed, { rate })}>
          <Text variant="small" weight="medium" tabular color={color}>
            {rate}×
          </Text>
        </Pressable>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {RATES.map((one) => (
          <DropdownMenuItem key={one} selected={one === rate} onSelect={() => onRate(one)}>
            {`${one}×`}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

let playing: { pause: () => void } | null = null;
/** Pauses the player that was on before this one. */
export function onlyOne(player: { pause: () => void }) {
  if (playing !== player) {
    try {
      playing?.pause();
    } catch {
      // That player is gone from the screen already.
    }
  }
  playing = player;
}
