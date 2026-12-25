import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Text, type TextProps } from "./text";

/** What to show when there is nothing yet, or nothing was found: an icon, a title, a sentence and one action. */
export const EmptyState = (props: BoxProps) => <Box align="center" gap={3} px={6} py={10} radius="card" border {...props} />;

export function EmptyStateIcon({ children, ...props }: BoxProps) {
  return (
    <Box align="center" justify="center" size={48} radius="full" bg="muted" aria-hidden {...props}>
      {content(children, { iconSize: 24 }, useColors().fgMuted)}
    </Box>
  );
}
export const EmptyStateTitle = (props: TextProps) => <Text variant="h5" align="center" {...props} />;
export const EmptyStateDescription = ({ style, ...props }: TextProps) => <Text variant="small" color="fgMuted" align="center" style={[{ maxWidth: 280 }, style]} {...props} />;
