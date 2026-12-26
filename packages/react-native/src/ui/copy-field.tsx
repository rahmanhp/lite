import { EyeSlashStrokeIcon, EyeStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "./box";
import { CopyButton } from "./code-block";
import { useFieldControl } from "./field";
import { IconButton } from "./icon-button";
import { InputBox, type InputSize } from "./input";
import { Text } from "./text";

const LABELS = { copy: "Copy", copied: "Copied", show: "Show", hide: "Hide" };

export type CopyFieldProps = {
  /** The text to copy, such as a link or an API key. */
  value: string;
  size?: InputSize;
  /** Hides the text behind dots, with a button to show it. Copy still copies the real text. */
  secret?: boolean;
  /** Copies in your own way instead of with `expo-clipboard`. */
  onCopy?: (text: string) => void;
  "aria-label"?: string;
  labels?: Partial<typeof LABELS>;
};

/** Text people take somewhere else: a link, a key or a code, in a field they can't change, with a Copy button. */
export function CopyField({ value, size = "md", secret = false, onCopy, labels, ...props }: CopyFieldProps) {
  const l = { ...LABELS, ...labels };
  const [shown, setShown] = useState(!secret);
  const field = useFieldControl(props);
  return (
    <InputBox size={size} style={{ paddingEnd: 4 }}>
      <Box flex accessible aria-label={[field["aria-label"], shown ? value : undefined].filter(Boolean).join(", ")}>
        <Text mono={secret} variant="small" selectable={shown} numberOfLines={1} ellipsizeMode="middle">
          {shown ? value : "•".repeat(Math.min(24, value.length))}
        </Text>
      </Box>
      <Box row>
        {secret && (
          <IconButton size="sm" color="fgMuted" aria-label={shown ? l.hide : l.show} onPress={() => setShown(!shown)}>
            {shown ? <EyeSlashStrokeIcon /> : <EyeStrokeIcon />}
          </IconButton>
        )}
        <CopyButton text={value} label={l.copy} copiedLabel={l.copied} onCopy={onCopy} />
      </Box>
    </InputBox>
  );
}
