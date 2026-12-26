import { ArrowLeftStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Pressable, type PressableProps } from "./pressable";

export type PageHeaderProps = BoxProps & {
  title: ReactNode;
  /** One or two sentences under the title. */
  description?: ReactNode;
  /** Above the title: a PageHeaderBack. */
  nav?: ReactNode;
  /** Before the title: an Avatar or an icon, 40 dp. */
  media?: ReactNode;
  /** After the title: a Badge with the state of the page. */
  status?: ReactNode;
  /** Small facts in a row under the description: an owner, a date. */
  meta?: ReactNode;
  /** The buttons of the page, with the primary one last. */
  actions?: ReactNode;
  /** Tabs under the header. */
  children?: ReactNode;
};

/** The top of a screen: where you are, what this screen is, and what you can do here. */
export function PageHeader({ title, description, nav, media, status, meta, actions, children, ...props }: PageHeaderProps) {
  const colors = useColors();
  return (
    <Box gap={4} role="banner" {...props}>
      <Box gap={2}>
        {nav}
        <Box row gap={3} align="center">
          {media}
          <Box row flex wrap align="center" gapX={2} gapY={1}>
            {content(title, { variant: "h3" }, colors.fg)}
            {status}
          </Box>
        </Box>
        {content(description, { variant: "body" }, colors.fgMuted)}
        {meta && (
          <Box row wrap align="center" gapX={4} gapY={1.5}>
            {meta}
          </Box>
        )}
      </Box>
      {actions && (
        <Box row wrap gap={2}>
          {actions}
        </Box>
      )}
      {children}
    </Box>
  );
}

/** One fact in `meta`: an icon with a short text. */
export function PageHeaderMeta({ children, ...props }: BoxProps) {
  return (
    <Box row align="center" gap={1.5} {...props}>
      {content(children, { variant: "small", iconSize: 16 }, useColors().fgMuted)}
    </Box>
  );
}

/** The way back to the screen above, where the app has no header of its own. */
export function PageHeaderBack({ children, ...props }: PressableProps) {
  return (
    <Pressable row self="start" align="center" gap={1.5} h={32} role="link" {...props}>
      {content([<ArrowLeftStrokeIcon key="icon" />, children], { variant: "small", weight: "medium", iconSize: 18 }, useColors().fgMuted)}
    </Pressable>
  );
}
