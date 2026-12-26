import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { Enter } from "@/lib/enter";
import { useInsets } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Pressable, type PressableProps } from "./pressable";
import { Text } from "./text";

export type BottomTabBarProps = BoxProps & {
  /** Names the bar for screen readers, such as "Main". */
  "aria-label": string;
};

/** The main places of an app, within reach of the thumb. It leaves room for the home bar of the phone. Works as the `tabBar` of React Navigation and Expo Router. */
export function BottomTabBar({ style, children, ...props }: BottomTabBarProps) {
  const colors = useColors();
  return (
    <Box row role="tablist" bg="bg" style={[{ borderTopWidth: 1, borderColor: colors.line, paddingBottom: useInsets().bottom }, style]} {...props}>
      {children}
    </Box>
  );
}

export type BottomTabBarItemProps = Omit<PressableProps, "children"> & {
  label: string;
  /** The icon: use the Stroke style. */
  icon: ReactNode;
  /** The icon of the open place: the same one in the Solid style. */
  activeIcon?: ReactNode;
  active?: boolean;
  /** A count on the icon; `true` shows a dot only. */
  badge?: ReactNode;
  /** What the badge means for screen readers, such as "3 new messages". */
  badgeLabel?: string;
};

/** One place: an icon with its name under it. At most five fit. */
export function BottomTabBarItem({ label, icon, activeIcon, active = false, badge, badgeLabel, ...props }: BottomTabBarItemProps) {
  const colors = useColors();
  const color = active ? colors.link : colors.fgMuted;
  return (
    <Pressable flex align="center" justify="center" gap={1} py={1.5} hitSlop={0} role="tab" aria-selected={active} aria-label={[label, badge ? badgeLabel : undefined].filter(Boolean).join(", ")} style={{ minHeight: 52 }} {...props}>
      <Enter key={active ? "on" : "off"} pop={active} distance={0}>
        {content(active ? (activeIcon ?? icon) : icon, { iconSize: 24 }, color)}
        {badge && (
          <Box align="center" justify="center" radius="full" bg="dangerSolid" style={badge === true ? { position: "absolute", top: 0, right: -2, width: 8, height: 8 } : { position: "absolute", top: -4, left: 14, minWidth: 18, height: 18, paddingHorizontal: 5 }}>
            {badge !== true && content(badge, { variant: "captionSm", weight: "semibold", tabular: true, allowFontScaling: false }, colors.primaryFg)}
          </Box>
        )}
      </Enter>
      <Text variant="caption" weight="medium" color={color} truncate maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}
