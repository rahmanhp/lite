import { Linking, type GestureResponderEvent } from "react-native";
import { Text, type TextProps } from "./text";

export type LinkProps = TextProps & {
  tone?: "default" | "muted";
  /** Opened in the browser or the app it belongs to. For a screen of your own app use `onPress` with your router. */
  href?: string;
};

/** A link, alone or inside a sentence. */
export function Link({ tone = "default", href, onPress, ...props }: LinkProps) {
  const press = (event: GestureResponderEvent) => {
    onPress?.(event);
    if (href && !event.defaultPrevented) void Linking.openURL(href);
  };
  return <Text role="link" weight="medium" color={tone === "muted" ? "fgMuted" : "link"} onPress={press} {...props} />;
}
