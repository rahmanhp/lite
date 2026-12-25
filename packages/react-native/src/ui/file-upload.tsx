import { CancelStrokeIcon, FileStrokeIcon, UploadStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { plain } from "@/lib/named";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { Bar } from "./progress";
import { Text } from "./text";

export type FileUploadProps = BoxProps & {
  /** The main line, such as "Choose files". */
  title: ReactNode;
  /** The types and size it takes, such as "PNG, JPG or PDF, up to 10 MB". */
  hint?: ReactNode;
  /** Opens your file or photo picker, such as expo-document-picker or expo-image-picker. */
  onPick: () => void;
  disabled?: boolean;
  /** The files, under the area (FileUploadItem). */
  children?: ReactNode;
};

/** An area to tap that opens the file picker of your app. */
export function FileUpload({ title, hint, onPick, disabled, children, ...props }: FileUploadProps) {
  const colors = useColors();
  return (
    <Box gap={2} {...props}>
      <Pressable align="center" gap={2} px={6} py={7} radius="card" border="lineStrong" bg="bg" pressedBg="primarySubtle" aria-label={plain(title)} accessibilityHint={plain(hint)} disabled={disabled} onPress={onPick} style={{ borderStyle: "dashed" }}>
        <Box align="center" justify="center" size={40} radius="full" bg="muted">
          <Icon as={UploadStrokeIcon} />
        </Box>
        {content(title, { variant: "small", weight: "medium", align: "center" }, colors.fg)}
        {content(hint, { variant: "caption", align: "center" }, colors.fgMuted)}
      </Pressable>
      {children}
    </Box>
  );
}

export type FileUploadItemProps = BoxProps & {
  name: string;
  /** The size or the state, after the name. */
  detail?: string;
  /** 0 to 100 while it uploads; leave it out when it is done. */
  progress?: number;
  onRemove?: () => void;
  removeLabel?: string;
};

export function FileUploadItem({ name, detail, progress, onRemove, removeLabel = `Remove ${name}`, ...props }: FileUploadItemProps) {
  return (
    <Box row align="center" gap={2.5} pl={3} pr={onRemove ? 1.5 : 3} py={1.5} radius="control" border style={{ minHeight: 48 }} {...props}>
      <Icon as={FileStrokeIcon} color="fgMuted" />
      <Box flex gap={1.5} accessible role={progress === undefined ? undefined : "progressbar"} aria-label={detail ? `${name}, ${detail}` : name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress === undefined ? undefined : Math.round(progress)}>
        <Text variant="small" weight="medium" truncate>
          {name}
          {detail && (
            <Text weight="regular" color="fgMuted">
              {" "}
              · {detail}
            </Text>
          )}
        </Text>
        {progress !== undefined && <Bar value={progress} height={4} />}
      </Box>
      {onRemove && (
        <IconButton size="sm" aria-label={removeLabel} color="fgMuted" onPress={onRemove}>
          <CancelStrokeIcon />
        </IconButton>
      )}
    </Box>
  );
}
