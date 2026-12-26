import { ArrowRightStrokeIcon } from "@liteds/icons-react-native";
import { Children, createContext, Fragment, useContext } from "react";
import { content } from "@/lib/content";
import { Enter } from "@/lib/enter";
import { plain } from "@/lib/named";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable, type PressableProps } from "./pressable";

type Layout = "row" | "list";
const LayoutContext = createContext<Layout>("row");
export type SuggestionsProps = BoxProps & {
  /** Pills that wrap, or rows with a line between them. */
  layout?: Layout;
  /** Names the group, such as "Suggestions". */
  "aria-label": string;
};

/** Prompts to start with or to go on with. They arrive one by one. */
export function Suggestions({ layout = "row", children, ...props }: SuggestionsProps) {
  const list = layout === "list";
  return (
    <LayoutContext.Provider value={layout}>
      <Box role="list" {...(list ? { self: "stretch" } : { row: true, wrap: true, gap: 2 })} {...props}>
        {Children.toArray(children).map((child, i) => (
          <Fragment key={i}>
            {list && i > 0 && <Box h={1} bg="line" />}
            <Enter delay={i * 60} style={list ? undefined : { maxWidth: "100%" }}>
              {child}
            </Enter>
          </Fragment>
        ))}
      </Box>
    </LayoutContext.Provider>
  );
}

export type SuggestionProps = Omit<PressableProps, "onSelect"> & {
  /** Called with the prompt: `value`, or the text of the button. */
  onSelect?: (text: string) => void;
  /** The prompt to send when it is longer than the text on the screen. */
  value?: string;
};

export function Suggestion({ onSelect, onPress, value, children, ...props }: SuggestionProps) {
  const colors = useColors();
  const list = useContext(LayoutContext) === "list";
  return (
    <Pressable
      row
      align="center"
      pressedBg="muted"
      onPress={(event) => {
        onPress?.(event);
        if (!event.defaultPrevented) onSelect?.(value ?? plain(children) ?? "");
      }}
      {...(list ? { gap: 3, px: 1, py: 2, style: { minHeight: 48 } } : { gap: 2, px: 3.5, py: 1.5, radius: "full" as const, border: true, style: { minHeight: 36 } })}
      {...props}
    >
      {list && <Icon as={ArrowRightStrokeIcon} size={18} color="fgMuted" />}
      {content(children, { variant: "small", iconSize: 18 }, colors.fg)}
    </Pressable>
  );
}
