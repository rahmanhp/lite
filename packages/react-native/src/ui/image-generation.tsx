import { ArrowClockwiseStrokeIcon, CheckStrokeIcon, DownloadSimpleStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { Image, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useAnnounce } from "@/lib/announce";
import { Blink } from "@/lib/blink";
import { Enter } from "@/lib/enter";
import { useMoving } from "@/lib/motion";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  images: "Images",
  waiting: "Waiting",
  creating: (progress?: number) => (progress === undefined ? "Creating" : `Creating ${Math.round(progress)}%`),
  ready: (count: number) => (count === 1 ? "The image is ready" : `${count} images are ready`),
  error: "This image could not be made",
  retry: "Try again",
  download: (name: string) => `Download ${name}`,
  select: (name: string) => `Choose ${name}`,
};

export type GeneratedImage = {
  id: string;
  status?: "waiting" | "creating" | "done" | "error";
  /** 0 to 100 while it is made. */
  progress?: number;
  /** The image. While it is made, a rough version shows up blurred and gets sharper with `progress`. */
  src?: string;
  /** What is on it, in words. */
  alt: string;
};
export type ImageGenerationProps = Omit<BoxProps, "children"> & {
  images: GeneratedImage[];
  /** What people asked for, shown under the images. */
  prompt?: string;
  /** Width by height. */
  ratio?: "1/1" | "4/3" | "3/4" | "16/9" | "9/16";
  /** Id of the chosen image. */
  value?: string;
  /** Makes the finished images buttons, to choose one to go on with. */
  onValueChange?: (id: string) => void;
  /** Shows Download on every finished image: save or share the file. */
  onDownload?: (image: GeneratedImage) => void;
  /** Shows Try again on an image that failed. */
  onRetry?: (image: GeneratedImage) => void;
  labels?: Partial<typeof LABELS>;
};

function Picture({ image, waiting }: { image: GeneratedImage; waiting: boolean }) {
  const left = waiting ? 1 - (image.progress ?? 0) / 100 : 0;
  const scale = useMoving(1 + left * 0.15, "slowest");
  const size = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, size]}>
      <Image source={{ uri: image.src }} alt={waiting ? "" : image.alt} blurRadius={left * 24} style={{ width: "100%", height: "100%" }} />
    </Animated.View>
  );
}

/** Images while they are made, and to choose from when they are ready. */
export function ImageGeneration({ images, prompt, ratio = "1/1", value, onValueChange, onDownload, onRetry, labels, ...props }: ImageGenerationProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const done = images.filter((image) => (image.status ?? "done") === "done").length;
  const busy = images.some((image) => image.status === "waiting" || image.status === "creating");
  useAnnounce(busy ? l.creating() : done > 0 ? l.ready(done) : undefined);
  const [width, height] = ratio.split("/").map(Number) as [number, number];
  return (
    <Box gap={3} aria-label={prompt ?? l.images} aria-busy={busy || undefined} {...props}>
      <Box row wrap gap={2}>
        {images.map((image) => {
          const status = image.status ?? "done";
          const waiting = status === "waiting" || status === "creating";
          const chosen = value === image.id;
          return (
            // The ring of the chosen image is outside, with a gap, so the image keeps its size.
            <View key={image.id} style={{ width: images.length > 1 ? "48%" : "100%", flexGrow: 1, aspectRatio: width / height, borderRadius: 14, outlineWidth: chosen ? 2 : 0, outlineOffset: 2, outlineColor: colors.ring }}>
              <Pressable flex radius={12} bg="muted" inert={status !== "done" || !onValueChange} aria-selected={chosen} aria-label={onValueChange ? l.select(image.alt) : undefined} onPress={() => onValueChange?.(image.id)} style={{ overflow: "hidden" }}>
                {waiting && <Blink low={0.4} ms={1000} style={{ ...StyleSheet.absoluteFill, backgroundColor: colors.line }} />}
                {status !== "error" && image.src && <Picture image={image} waiting={waiting} />}
                {waiting && (
                  <Box radius="full" bg="bg" px={2} py={0.5} style={{ position: "absolute", bottom: 8, start: 8, boxShadow: shadow.sm }}>
                    <Text variant="caption" weight="medium" tabular>
                      {status === "waiting" ? l.waiting : l.creating(image.progress)}
                    </Text>
                  </Box>
                )}
                {status === "error" && (
                  <Box fill align="center" justify="center" gap={3} p={3}>
                    <Box align="center" gap={1.5}>
                      <Icon as={WarningCircleStrokeIcon} color="danger" />
                      <Text variant="caption" color="danger" align="center">
                        {l.error}
                      </Text>
                    </Box>
                    {onRetry && (
                      <Button size="sm" variant="secondary" onPress={() => onRetry(image)}>
                        <ArrowClockwiseStrokeIcon />
                        {l.retry}
                      </Button>
                    )}
                  </Box>
                )}
                {chosen && status === "done" && (
                  <Enter pop style={{ position: "absolute", top: 8, start: 8 }}>
                    <Box size={24} align="center" justify="center" radius="full" bg="primary">
                      <Icon as={CheckStrokeIcon} size={14} color="primaryFg" />
                    </Box>
                  </Enter>
                )}
              </Pressable>
              {status === "done" && onDownload && (
                <IconButton size="sm" variant="secondary" aria-label={l.download(image.alt)} onPress={() => onDownload(image)} style={{ position: "absolute", top: 8, end: 8, boxShadow: shadow.sm }}>
                  <DownloadSimpleStrokeIcon />
                </IconButton>
              )}
            </View>
          );
        })}
      </Box>
      {prompt && (
        <Text variant="caption" color="fgMuted">
          {prompt}
        </Text>
      )}
    </Box>
  );
}
