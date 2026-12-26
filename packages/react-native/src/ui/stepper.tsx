import { CheckStrokeIcon } from "@liteds/icons-react-native";
import { Children, Fragment, type ReactNode } from "react";
import { content } from "@/lib/content";
import { plain } from "@/lib/named";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Text } from "./text";

export type StepStatus = "done" | "current" | "upcoming";
export type StepperProps = BoxProps & { orientation?: "horizontal" | "vertical" };

/** Where people are in a task with a few steps. */
export function Stepper({ orientation = "horizontal", children, ...props }: StepperProps) {
  const across = orientation === "horizontal";
  return (
    <Box role="list" {...(across ? { row: true, wrap: true, align: "center", gap: 3 } : { gap: 2 })} {...props}>
      {Children.toArray(children).map((step, i) => (
        <Fragment key={i}>
          {i > 0 && <Box aria-hidden bg="line" {...(across ? { h: 1, w: 12 } : { w: 1, h: 16, ml: 3 })} />}
          {step}
        </Fragment>
      ))}
    </Box>
  );
}

export type StepProps = BoxProps & {
  status: StepStatus;
  /** The number, shown until the step is done. */
  index: number;
  /** Read after the label, such as "completed". */
  statusLabel?: string;
  children: ReactNode;
};

export function Step({ status, index, statusLabel, children, ...props }: StepProps) {
  const colors = useColors();
  return (
    <Box row align="center" gap={2} accessible role="listitem" aria-label={[plain(children), statusLabel].filter(Boolean).join(", ")} aria-selected={status === "current"} {...props}>
      <Box
        align="center"
        justify="center"
        size={24}
        radius="full"
        bg={status === "done" ? "primary" : undefined}
        border={status === "done" ? undefined : status === "current" ? "link" : "lineStrong"}
        style={status === "current" && { borderWidth: 2 }}
      >
        {status === "done" ? (
          <Icon as={CheckStrokeIcon} size={14} color="primaryFg" />
        ) : (
          <Text variant="caption" weight="medium" color={status === "current" ? "link" : "fgMuted"} allowFontScaling={false}>
            {index}
          </Text>
        )}
      </Box>
      {content(children, { variant: "small", weight: "semibold" }, status === "upcoming" ? colors.fgMuted : colors.fg)}
    </Box>
  );
}
