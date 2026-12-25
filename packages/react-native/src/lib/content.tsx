import { Children, cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { Text, type TextProps } from "@/components/ui/text";

type Look = TextProps & { iconSize?: number };
type Icon = ReactElement<{ size?: number; color?: string; children?: ReactNode }>;
/** Lite Icons (and other icon sets) are components named `…Icon`. */
const isIcon = (type: unknown) => {
  const { displayName, name } = (typeof type === "function" || (typeof type === "object" && type !== null) ? type : {}) as { displayName?: string; name?: string };
  return /Icon$/.test(displayName ?? name ?? "");
};

/**
 * What CSS does for the content of a button: strings become Text, and icons get the size and color of that text. Anything
 * else is left as it is. `color` is a value, not a name, because icons take it as it is.
 */
export function content(children: ReactNode, { iconSize = 20, ...text }: Look, color: string): ReactNode {
  const out: ReactNode[] = [];
  let words: (string | number)[] = [];
  const flush = () => {
    if (words.length) out.push(<Text key={`t${out.length}`} {...text} style={[{ color }, text.style]}>{words.join("")}</Text>);
    words = [];
  };
  Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") return void words.push(child);
    if (child === null || child === undefined || typeof child === "boolean") return;
    flush();
    if (isValidElement(child) && child.type === Fragment) {
      out.push(<Fragment key={`f${out.length}`}>{content((child as Icon).props.children, { iconSize, ...text }, color)}</Fragment>);
    } else if (isValidElement(child) && isIcon(child.type)) {
      const icon = child as Icon;
      out.push(cloneElement(icon, { key: icon.key ?? `i${out.length}`, size: icon.props.size ?? iconSize, color: icon.props.color ?? color }));
    } else out.push(isValidElement(child) ? cloneElement(child, { key: child.key ?? `c${out.length}` }) : child);
  });
  flush();
  return out;
}
