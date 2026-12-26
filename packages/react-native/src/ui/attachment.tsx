import { ArrowClockwiseStrokeIcon, CancelStrokeIcon, FileTextStrokeIcon, ImageStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Image } from "react-native";
import { useAnnounce } from "@/lib/announce";
import { Enter } from "@/lib/enter";
import { formatSize } from "@/lib/format";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";
import { Text } from "./text";

export type AttachmentStatus = "ready" | "uploading" | "error";
const LABELS = {
  image: "Image",
  uploading: (progress?: number) => (progress === undefined ? "Uploading" : `Uploading ${Math.round(progress)}%`),
  uploaded: (name: string) => `${name} uploaded`,
  error: "Upload failed",
  remove: (name: string) => `Remove ${name}`,
  retry: (name: string) => `Try ${name} again`,
};

export type AttachmentProps = Omit<BoxProps, "children"> & {
  /** File name. A long one is cut in the middle, so the extension stays visible. */
  name: string;
  /** The kind of file in words, such as "PDF". Taken from the extension when left out. */
  type?: string;
  /** Size in bytes, shown as KB or MB. */
  fileSize?: number;
  /** Image to show as the thumbnail. */
  src?: string;
  status?: AttachmentStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** Shows Remove when set. Leave it out once the message is sent. */
  onRemove?: () => void;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
};

const IMAGES = /\.(png|jpe?g|gif|webp|avif|svg|heic|bmp)$/i;

/** A file or an image that goes with a message. */
export function Attachment({ name, type, fileSize, src, status = "ready", progress, onRemove, onRetry, labels, ...props }: AttachmentProps) {
  const l = { ...LABELS, ...labels };
  const image = Boolean(src) || IMAGES.test(name);
  const dot = name.lastIndexOf(".");
  const kind = type ?? (image ? l.image : dot > 0 ? name.slice(dot + 1).toUpperCase() : undefined);
  const failed = status === "error";
  const uploading = status === "uploading";
  const details = failed ? l.error : uploading ? l.uploading(progress) : [kind, fileSize === undefined ? undefined : formatSize(fileSize)].filter(Boolean).join(" · ");
  // Only an upload that was seen here is announced when it ends, not every file of an old message.
  const [uploaded, setUploaded] = useState(false);
  if (uploading && !uploaded) setUploaded(true);
  useAnnounce(failed ? `${name}, ${l.error}` : status === "ready" && uploaded ? l.uploaded(name) : undefined);
  return (
    <Enter pop style={{ maxWidth: "100%" }}>
      <Box row align="center" gap={2.5} p={2} pr={onRemove || (failed && onRetry) ? 1 : 3} radius="card" border={failed ? "danger" : "line"} bg="bg" style={{ width: 260, maxWidth: "100%" }} {...props}>
        <Tile size={40} bg={failed ? "dangerSubtle" : image && !uploading ? "primarySubtle" : "muted"} color={failed ? "danger" : image && !uploading ? "link" : "fgMuted"}>
          {uploading ? (
            <Spinner color="fgMuted" />
          ) : failed ? (
            <WarningCircleStrokeIcon />
          ) : src ? (
            <Image source={{ uri: src }} alt="" style={{ width: 40, height: 40 }} />
          ) : image ? (
            <ImageStrokeIcon />
          ) : (
            <FileTextStrokeIcon />
          )}
        </Tile>
        <Box flex gap={0.5} accessible aria-label={[name, details].filter(Boolean).join(", ")}>
          <Text variant="small" weight="medium" numberOfLines={1} ellipsizeMode="middle">
            {name}
          </Text>
          {details !== "" && (
            <Text variant="caption" color={failed ? "danger" : "fgMuted"} truncate>
              {details}
            </Text>
          )}
        </Box>
        {failed && onRetry && (
          <IconButton size="sm" color="fgMuted" aria-label={l.retry(name)} onPress={onRetry}>
            <ArrowClockwiseStrokeIcon />
          </IconButton>
        )}
        {onRemove && (
          <IconButton size="sm" color="fgMuted" aria-label={l.remove(name)} onPress={onRemove}>
            <CancelStrokeIcon />
          </IconButton>
        )}
      </Box>
    </Enter>
  );
}
