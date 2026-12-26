import { CancelStrokeIcon, CheckStrokeIcon, MicrophoneStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState } from "react";
import { useAnnounce } from "@/lib/announce";
import { formatTime } from "@/lib/format";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";
import { Text } from "./text";

const LABELS = {
  start: "Start talking",
  cancel: "Cancel recording",
  finish: "Finish recording",
  listening: "Listening",
  processing: "Writing down what you said",
  error: "The microphone is off. Allow it in the settings of your device.",
  retry: "Try again",
};

export type VoiceInputProps = Omit<BoxProps, "children"> & {
  status?: "idle" | "listening" | "processing" | "error";
  /** The loudness from 0 to 1, from the metering of your recorder (`expo-audio`). The bars follow the voice. */
  level?: number;
  onStart?: () => void;
  /** Stops and throws the recording away. */
  onCancel?: () => void;
  /** Stops and keeps the recording. */
  onFinish?: () => void;
  /** The line for an error. */
  error?: string;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

const BARS = 40;

function Waveform({ level }: { level: number }) {
  const colors = useColors();
  const now = useRef(level);
  now.current = level;
  const [levels, setLevels] = useState<number[]>(() => new Array(BARS).fill(0));
  useEffect(() => {
    const timer = setInterval(() => setLevels((list) => [...list.slice(1), now.current]), 80);
    return () => clearInterval(timer);
  }, []);
  return (
    <Box row flex h={28} align="center" justify="end" gap={0.5} aria-hidden style={{ overflow: "hidden" }}>
      {levels.map((value, i) => (
        <Box key={i} w={2} h={Math.max(3, 28 * Math.min(1, value))} radius="full" style={{ backgroundColor: colors.link, opacity: 0.3 + (0.7 * i) / BARS, flexShrink: 0 }} />
      ))}
    </Box>
  );
}

function Timer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(timer);
  }, []);
  return (
    <Text role="timer" variant="caption" color="fgMuted" tabular>
      {formatTime(seconds)}
    </Text>
  );
}

/** A microphone that turns into a bar with the voice, the time, Cancel and Finish. You record; it shows the state. */
export function VoiceInput({ status = "idle", level = 0, onStart, onCancel, onFinish, error, disabled = false, labels, ...props }: VoiceInputProps) {
  const l = { ...LABELS, ...labels };
  const message = error ?? l.error;
  useAnnounce(status === "listening" ? l.listening : status === "processing" ? l.processing : status === "error" ? message : undefined);
  if (status === "listening" || status === "processing") {
    return (
      <Box row align="center" gap={3} h={50} px={2} radius="full" bg="muted" self="stretch" {...props}>
        {status === "listening" ? (
          <>
            <IconButton size="sm" radius="full" aria-label={l.cancel} onPress={onCancel}>
              <CancelStrokeIcon />
            </IconButton>
            <Waveform level={level} />
            <Timer />
            <IconButton size="sm" variant="primary" radius="full" aria-label={l.finish} onPress={onFinish}>
              <CheckStrokeIcon />
            </IconButton>
          </>
        ) : (
          <Box row align="center" gap={2.5} px={2}>
            <Spinner size={18} color="fgMuted" />
            <Text variant="small" color="fgMuted">
              {l.processing}
            </Text>
          </Box>
        )}
      </Box>
    );
  }
  return (
    <Box row align="center" gap={3} {...props}>
      <IconButton size="lg" variant="primary" radius="full" aria-label={status === "error" ? l.retry : l.start} disabled={disabled} onPress={onStart}>
        <MicrophoneStrokeIcon />
      </IconButton>
      {status === "error" && (
        <Box row flex gap={1.5}>
          <Icon as={WarningCircleStrokeIcon} size={18} color="danger" />
          <Text variant="small" color="danger">
            {message}
          </Text>
        </Box>
      )}
    </Box>
  );
}
