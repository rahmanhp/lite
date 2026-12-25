import { CheckStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { Box, type BoxProps } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Pressable, type PressableProps } from "@/components/ui/pressable";
import { Text, type TextProps } from "@/components/ui/text";
import { content } from "./content";
import { useColors } from "./theme";

export type MenuRowProps = PressableProps & { tone?: "default" | "danger"; selected?: boolean; children?: ReactNode };

/** A row of a menu or a list of options. */
export function MenuRow({ tone = "default", selected, children, ...props }: MenuRowProps) {
  const colors = useColors();
  return (
    <Pressable row align="center" gap={3} px={3} py={2} radius="md" role="menuitem" pressedBg="muted" hitSlop={0} style={{ minHeight: 44 }} {...props}>
      <Box row flex align="center" gap={3}>
        {content(children, { variant: "body", iconSize: 20, style: { flexShrink: 1 } }, tone === "danger" ? colors.danger : colors.fg)}
      </Box>
      {selected && <Icon as={CheckStrokeIcon} size={18} />}
    </Pressable>
  );
}

export const MenuLabel = (props: TextProps) => <Text variant="caption" weight="medium" color="fgMuted" style={{ paddingHorizontal: 12, paddingVertical: 6 }} {...props} />;
export const MenuSeparator = (props: BoxProps) => <Box h={1} bg="line" mx={-1} my={1} aria-hidden {...props} />;
export const menuPanel = { padding: 4 } as const;
