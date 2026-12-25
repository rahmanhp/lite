import { shadow } from "@liteds/tokens-react-native";
import { Box, type BoxProps } from "./box";
import { Text, type TextProps } from "./text";

export type CardProps = BoxProps & { variant?: "outlined" | "elevated" };

/** A group of things that belong together. */
export function Card({ variant = "outlined", style, ...props }: CardProps) {
  const raised = variant === "elevated";
  return <Box gap={4} p={5} bg="bg" radius="card" border={!raised} style={[raised && { boxShadow: shadow.md }, style]} {...props} />;
}

export const CardHeader = (props: BoxProps) => <Box gap={1} {...props} />;
export const CardTitle = (props: TextProps) => <Text variant="h5" {...props} />;
export const CardDescription = (props: TextProps) => <Text variant="small" color="fgMuted" {...props} />;
export const CardContent = (props: BoxProps) => <Box gap={1} {...props} />;
export const CardFooter = (props: BoxProps) => <Box row align="center" gap={2} {...props} />;
