import { CheckCircleStrokeIcon, InfoStrokeIcon, WarningStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Text, type TextProps } from "./text";

const TONES = {
  info: { icon: InfoStrokeIcon, bg: "infoSubtle" },
  success: { icon: CheckCircleStrokeIcon, bg: "successSubtle" },
  warning: { icon: WarningStrokeIcon, bg: "warningSubtle" },
  danger: { icon: WarningStrokeIcon, bg: "dangerSubtle" },
} as const;

export type AlertProps = BoxProps & {
  tone?: keyof typeof TONES;
  /** Replaces the icon of the tone; `null` for none. */
  icon?: ReactNode;
  /** Shown at the end, such as a close IconButton. */
  action?: ReactNode;
};

/** A message in the page. Danger and Warning are read at once, the others when the screen reader is done. */
export function Alert({ tone = "info", icon, action, children, ...props }: AlertProps) {
  const colors = useColors();
  const urgent = tone === "danger" || tone === "warning";
  return (
    <Box row align="start" gap={3} px={4} py={3} radius="card" bg={TONES[tone].bg} role={urgent ? "alert" : "status"} aria-live={urgent ? "assertive" : "polite"} {...props}>
      {icon === undefined ? <Icon as={TONES[tone].icon} color={tone} /> : content(icon, {}, colors[tone])}
      <Box flex gap={0.5}>
        {content(children, { variant: "small" }, colors.fg)}
      </Box>
      {action}
    </Box>
  );
}

export const AlertTitle = (props: TextProps) => <Text variant="small" weight="semibold" {...props} />;
export const AlertDescription = (props: TextProps) => <Text variant="small" color="fgMuted" {...props} />;
/** Text actions under the description, such as Links. */
export const AlertActions = (props: BoxProps) => <Box row wrap gap={4} pt={1.5} {...props} />;
