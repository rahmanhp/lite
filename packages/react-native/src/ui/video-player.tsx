import { FullscreenEnterStrokeIcon, PauseSolidIcon, PlaySolidIcon, SpeakerHighStrokeIcon, SpeakerSlashStrokeIcon, CaptionSolidIcon, CaptionStrokeIcon } from "@liteds/icons-react-native";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useRef, useState } from "react";
import { Image, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { fill } from "@/lib/fill";
import { formatTime } from "@/lib/format";
import { MEDIA_LABELS, onlyOne, SeekBar, SKIP, SpeedMenu } from "@/lib/media";
import { useMoving } from "@/lib/motion";
import { Box, type BoxProps } from "./box";
import { IconButton, type IconButtonProps } from "./icon-button";
import { Pressable } from "./pressable";
import { Spinner } from "./spinner";
import { Text } from "./text";

const LABELS = { ...MEDIA_LABELS, controls: "Show the controls", captionsOn: "Show captions", captionsOff: "Hide captions", fullscreen: "Full screen" };

export type VideoPlayerProps = Omit<BoxProps, "children"> & {
  /** The address of the file or the stream, or `require("./film.mp4")`. Captions that are in it get a button. */
  src: string | number;
  /** What the video is, for screen readers and on top of the picture. */
  title: string;
  /** The picture before it plays. */
  poster?: string;
  /** Width divided by height. */
  aspect?: number;
  /** Plays again from the start when it ends. */
  loop?: boolean;
  labels?: Partial<typeof LABELS>;
};
/** How long the controls stay while it plays, in milliseconds. */
const STAY = 3000;
const OnDark = (props: IconButtonProps) => <IconButton size="sm" color="#ffffff" pressedBg="#ffffff33" {...props} />;

/** A video with controls on top of the picture. They fade while it plays and come back with a tap. It needs `expo-video`. */
export function VideoPlayer({ src, title, poster, aspect = 16 / 9, loop = false, labels, style, ...props }: VideoPlayerProps) {
  const l = { ...LABELS, ...labels };
  const player = useVideoPlayer(src, (made) => {
    made.loop = loop;
    made.timeUpdateEventInterval = 0.25;
  });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  const { currentTime } = useEvent(player, "timeUpdate", { currentTime: player.currentTime, currentLiveTimestamp: null, currentOffsetFromLive: null, bufferedPosition: 0 });
  const { status } = useEvent(player, "statusChange", { status: player.status });
  const { muted } = useEvent(player, "mutedChange", { muted: player.muted });
  const { availableSubtitleTracks: tracks } = useEvent(player, "availableSubtitleTracksChange", { availableSubtitleTracks: player.availableSubtitleTracks });
  const { subtitleTrack } = useEvent(player, "subtitleTrackChange", { subtitleTrack: player.subtitleTrack });
  const view = useRef<VideoView>(null);
  const [rate, setRate] = useState(1);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(true);
  /** Counts the taps, so each one starts the wait again. */
  const [used, setUsed] = useState(0);
  const visible = shown || !isPlaying;
  useEffect(() => {
    if (!shown || !isPlaying) return;
    const timer = setTimeout(() => setShown(false), STAY);
    return () => clearTimeout(timer);
  }, [shown, isPlaying, used]);
  const seen = useMoving(visible ? 1 : 0);
  const fade = useAnimatedStyle(() => ({ opacity: seen.value }));
  const total = Number.isFinite(player.duration) ? player.duration : 0;
  const stay = () => {
    setShown(true);
    setUsed((n) => n + 1);
  };
  const seek = (seconds: number) => {
    player.currentTime = Math.min(total, Math.max(0, seconds));
    stay();
  };
  const toggle = () => {
    stay();
    if (isPlaying) return player.pause();
    setStarted(true);
    onlyOne(player);
    if (total > 0 && currentTime >= total - 0.1) player.replay();
    else player.play();
  };
  return (
    <Box radius="card" role="group" aria-label={title} style={[{ aspectRatio: aspect, overflow: "hidden", backgroundColor: "#000" }, style]} {...props}>
      <VideoView ref={view} player={player} nativeControls={false} contentFit="contain" style={StyleSheet.absoluteFill} />
      {poster && !started && <Image source={{ uri: poster }} alt="" style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]} />}
      <Pressable aria-label={l.controls} hitSlop={0} style={StyleSheet.absoluteFill} onPress={() => (visible && isPlaying ? setShown(false) : stay())} />
      {status === "error" ? (
        <Box align="center" justify="center" pointerEvents="none" p={4} style={StyleSheet.absoluteFill}>
          <Text variant="small" color="#ffffff" role="alert" align="center">
            {l.error}
          </Text>
        </Box>
      ) : (
        <Animated.View pointerEvents={visible ? "box-none" : "none"} aria-hidden={!visible} style={[StyleSheet.absoluteFill, { justifyContent: "space-between", backgroundColor: "#00000059" }, fade]}>
          <Text variant="small" weight="medium" color="#ffffff" truncate style={{ paddingHorizontal: 12, paddingTop: 10 }}>
            {title}
          </Text>
          <Box row align="center" justify="center" gap={6} pointerEvents="box-none">
            <OnDark size="md" aria-label={fill(l.back, { seconds: SKIP })} onPress={() => seek(currentTime - SKIP)}>
              <Text variant="small" weight="medium" color="#ffffff" tabular>{`−${SKIP}`}</Text>
            </OnDark>
            <Pressable size={56} align="center" justify="center" radius="full" pressedBg="#ffffff40" aria-label={isPlaying ? l.pause : l.play} onPress={toggle} style={{ backgroundColor: "#ffffff26" }}>
              {status === "loading" && started ? <Spinner size={24} color="#ffffff" /> : isPlaying ? <PauseSolidIcon size={26} color="#ffffff" /> : <PlaySolidIcon size={26} color="#ffffff" />}
            </Pressable>
            <OnDark size="md" aria-label={fill(l.forward, { seconds: SKIP })} onPress={() => seek(currentTime + SKIP)}>
              <Text variant="small" weight="medium" color="#ffffff" tabular>{`+${SKIP}`}</Text>
            </OnDark>
          </Box>
          <Box px={3} pb={1}>
            <Box row align="center">
              <Box flex>
                <Text variant="caption" color="#ffffff" tabular>
                  {fill(l.position, { at: formatTime(currentTime), total: formatTime(total) }).replace(" of ", " / ")}
                </Text>
              </Box>
              <SpeedMenu
                rate={rate}
                labels={l}
                color="#ffffff"
                onRate={(next) => {
                  setRate(next);
                  player.playbackRate = next;
                }}
              />
              {tracks.length > 0 && (
                <OnDark
                  aria-label={subtitleTrack ? l.captionsOff : l.captionsOn}
                  onPress={() => {
                    player.subtitleTrack = subtitleTrack ? null : tracks[0]!;
                    stay();
                  }}
                >
                  {subtitleTrack ? <CaptionSolidIcon /> : <CaptionStrokeIcon />}
                </OnDark>
              )}
              <OnDark
                aria-label={muted ? l.unmute : l.mute}
                onPress={() => {
                  player.muted = !muted;
                  stay();
                }}
              >
                {muted ? <SpeakerSlashStrokeIcon /> : <SpeakerHighStrokeIcon />}
              </OnDark>
              <OnDark aria-label={l.fullscreen} onPress={() => void view.current?.enterFullscreen()}>
                <FullscreenEnterStrokeIcon />
              </OnDark>
            </Box>
            <SeekBar at={currentTime} total={total} onSeek={seek} labels={l} color="#ffffff" track="#ffffff59" />
          </Box>
        </Animated.View>
      )}
    </Box>
  );
}
