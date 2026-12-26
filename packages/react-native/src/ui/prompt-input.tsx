import { ArrowUpStrokeIcon, MicrophoneStrokeIcon, PlusStrokeIcon, StopSolidIcon } from "@liteds/icons-react-native";
import { useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Platform, TextInput } from "react-native";
import { content } from "@/lib/content";
import { TYPE, useLiteTheme } from "@/lib/theme";
import { Attachment, type AttachmentStatus } from "./attachment";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { useInputText } from "./input";
import { Pressable } from "./pressable";

const LABELS = { field: "Message", placeholder: "Ask anything", add: "Add files", voice: "Voice", send: "Send", stop: "Stop" };

export type PromptFile = {
  id: string;
  name: string;
  size?: number;
  /** Image to show as the thumbnail. */
  src?: string;
  /** Send stays off until every file is `ready`. */
  status?: AttachmentStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
};

export type PromptInputProps = Omit<BoxProps, "children"> & {
  /** The text. Clear it yourself once the message is really sent. */
  value: string;
  onValueChange: (value: string) => void;
  files?: PromptFile[];
  /** Shows Remove on the files. Called with the whole list after a change. */
  onFilesChange?: (files: PromptFile[]) => void;
  /** Shows Add. Opens your file or photo picker; put what was picked in `files`. */
  onAdd?: () => void;
  /** Called by Try again on a file that failed. */
  onFileRetry?: (file: PromptFile) => void;
  /** `writing` turns Send into Stop. People can already type the next message. */
  status?: "ready" | "writing";
  onSend?: () => void;
  onStop?: () => void;
  /** Shows Voice when set. */
  onVoice?: () => void;
  /** More controls after Add, such as ModelPicker or ContextMeter. */
  toolbar?: ReactNode;
  /** One line under the field, such as why the message can't be sent. */
  message?: ReactNode;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** The field where people write to the assistant. It grows to eight lines; the return key starts a new line. */
export function PromptInput({ value, onValueChange, files = [], onFilesChange, onAdd, onFileRetry, status = "ready", onSend, onStop, onVoice, toolbar, message, disabled = false, labels, ...props }: PromptInputProps) {
  const l = { ...LABELS, ...labels };
  const { colors } = useLiteTheme();
  const text = useInputText("md", disabled);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const writing = status === "writing";
  const canSend = !disabled && !writing && (value.trim() !== "" || files.length > 0) && files.every((file) => (file.status ?? "ready") === "ready");
  const line = TYPE.body.lineHeight;
  return (
    <Box gap={2} {...props}>
      <Pressable
        accessible={false}
        gap={2.5}
        p={3}
        radius={22}
        bg="bg"
        border={focused ? "link" : "lineStrong"}
        role="none"
        onPress={() => field.current?.focus()}
        style={[{ opacity: 1 }, disabled && { opacity: 0.5 }]}
      >
        {files.length > 0 && (
          <Box row wrap gap={2}>
            {files.map((file) => (
              <Attachment
                key={file.id}
                name={file.name}
                fileSize={file.size}
                src={file.src}
                status={file.status}
                progress={file.progress}
                onRetry={onFileRetry && (() => onFileRetry(file))}
                onRemove={onFilesChange && (() => onFilesChange(files.filter((other) => other.id !== file.id)))}
              />
            ))}
          </Box>
        )}
        <TextInput
          ref={field}
          multiline
          value={value}
          editable={!disabled}
          aria-label={l.field}
          placeholder={l.placeholder}
          placeholderTextColor={colors.fgSubtle}
          selectionColor={colors.link}
          onChangeText={onValueChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          // With a keyboard on the web, Enter sends and Shift+Enter starts a new line.
          onKeyPress={(event) => {
            const key = event.nativeEvent as { key: string; shiftKey?: boolean; isComposing?: boolean };
            if (Platform.OS !== "web" || key.key !== "Enter" || key.shiftKey || key.isComposing) return;
            event.preventDefault();
            if (canSend) onSend?.();
          }}
          style={[text, { flex: undefined, lineHeight: line, minHeight: line, maxHeight: line * 8, paddingHorizontal: 4, textAlignVertical: "top" }, Platform.OS === "web" && ({ fieldSizing: "content" } as object)]}
        />
        <Box row align="center" gap={1}>
          {onAdd && (
            <IconButton size="sm" aria-label={l.add} disabled={disabled} color="fgMuted" onPress={onAdd}>
              <PlusStrokeIcon />
            </IconButton>
          )}
          <Box row flex align="center" gap={1}>
            {toolbar}
          </Box>
          {onVoice && (
            <IconButton size="sm" aria-label={l.voice} disabled={disabled} color="fgMuted" onPress={onVoice}>
              <MicrophoneStrokeIcon />
            </IconButton>
          )}
          {writing ? (
            <IconButton size="sm" aria-label={l.stop} radius="full" bg="inverse" color="bg" onPress={onStop}>
              <StopSolidIcon />
            </IconButton>
          ) : (
            <IconButton size="sm" variant="primary" radius="full" aria-label={l.send} disabled={!canSend} onPress={onSend} {...(!canSend && { bg: "muted", color: "fgSubtle", style: { opacity: 1 } })}>
              <ArrowUpStrokeIcon />
            </IconButton>
          )}
        </Box>
      </Pressable>
      {message && (
        <Box px={1} aria-live="polite">
          {content(message, { variant: "caption" }, colors.fgMuted)}
        </Box>
      )}
    </Box>
  );
}
