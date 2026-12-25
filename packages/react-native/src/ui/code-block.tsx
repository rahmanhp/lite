import { CheckStrokeIcon, CopyStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, ScrollView } from "react-native";
import { copyText } from "@/lib/clipboard";
import { Box, type BoxProps } from "./box";
import { IconButton, type IconButtonProps } from "./icon-button";
import { Text } from "./text";

/** Copies text, and says so for two seconds. Needs `expo-clipboard`, or your own `onCopy`. */
export function useCopy(copiedLabel: string, onCopy?: (text: string) => void) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async (text: string) => {
    if (onCopy) onCopy(text);
    else if (!(await copyText(text))) return;
    setCopied(true);
    AccessibilityInfo.announceForAccessibility(copiedLabel);
  };
  return [copied, copy] as const;
}

export type CopyButtonProps = Omit<IconButtonProps, "onPress" | "children" | "aria-label"> & {
  text: string;
  label: string;
  copiedLabel: string;
  /** Copies in your own way instead of with `expo-clipboard`. */
  onCopy?: (text: string) => void;
};

/** An icon button that copies `text`; its icon turns into a check for a moment. */
export function CopyButton({ text, label, copiedLabel, onCopy, size = "sm", ...props }: CopyButtonProps) {
  const [copied, copy] = useCopy(copiedLabel, onCopy);
  return (
    <IconButton size={size} color="fgMuted" aria-label={copied ? copiedLabel : label} onPress={() => void copy(text)} {...props}>
      {copied ? <CheckStrokeIcon /> : <CopyStrokeIcon />}
    </IconButton>
  );
}

export type CodeBlockProps = BoxProps & {
  code: string;
  /** Header text, such as a file name. */
  title?: string;
  copyLabel: string;
  copiedLabel: string;
  /** The code in colors, as Text inside Text; the plain `code` when left out. */
  children?: ReactNode;
  copyButton?: boolean;
};

/** Code in the mono font. Long lines scroll sideways. */
export function CodeBlock({ code, title, copyLabel, copiedLabel, copyButton = true, children, style, ...props }: CodeBlockProps) {
  const copy = copyButton && <CopyButton text={code} label={copyLabel} copiedLabel={copiedLabel} />;
  return (
    <Box radius="card" border bg="surface" style={[{ overflow: "hidden" }, style]} {...props}>
      {title && (
        <>
          <Box row align="center" justify="between" gap={2} h={44} pl={4} pr={1}>
            <Text variant="caption" weight="medium" color="fgMuted" truncate>
              {title}
            </Text>
            {copy}
          </Box>
          <Box h={1} bg="line" />
        </>
      )}
      <ScrollView horizontal contentContainerStyle={{ padding: 16, paddingRight: !title && copyButton ? 48 : 16 }}>
        <Text variant="code" selectable>
          {children ?? code}
        </Text>
      </ScrollView>
      {!title && copy && <Box style={{ position: "absolute", top: 4, right: 4 }}>{copy}</Box>}
    </Box>
  );
}
