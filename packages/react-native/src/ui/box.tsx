import { Children, Fragment, useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { useWindowDimensions, View, type LayoutChangeEvent, type ViewProps } from "react-native";
import { takeLayout, type LayoutProps } from "@/lib/style";
import { useColors } from "@/lib/theme";

export type BoxProps = ViewProps &
  LayoutProps & {
    ref?: Ref<ComponentRef<typeof View>>;
    /** A line between the children, as in a list. */
    divide?: boolean;
    /** Children in columns of equal width. By the width of the Box in dp: `{ 0: 1, 480: 2 }` is two columns from 480. */
    cols?: number | Record<number, number>;
  };

/** A `View` with its layout as props, in Lite steps of 4 dp: `<Box row align="center" gap={2} p={4} bg="surface">`. */
export function Box({ divide, cols, children, ...props }: BoxProps) {
  const [layout, { style, ...rest }] = takeLayout(props, useColors());
  if (cols)
    return (
      <Columns cols={cols} layout={layout} style={style} {...rest}>
        {children}
      </Columns>
    );
  return (
    <View style={[layout, style]} {...rest}>
      {divide ? <Divided>{children}</Divided> : children}
    </View>
  );
}

const Divided = ({ children }: { children: ReactNode }) =>
  Children.toArray(children).map((child, i) => (
    <Fragment key={i}>
      {i > 0 && <Box borderTop />}
      {child}
    </Fragment>
  ));

function Columns({ cols, layout, style, children, onLayout, ...props }: ViewProps & { cols: number | Record<number, number>; layout: ViewProps["style"] }) {
  // Until the first layout, the window is the best guess.
  const [width, setWidth] = useState(useWindowDimensions().width);
  const count = typeof cols === "number" ? cols : Math.max(1, ...Object.entries(cols).map(([from, n]) => (width >= Number(from) ? n : 1)));
  const items = Children.toArray(children);
  const rows = Array.from({ length: Math.ceil(items.length / count) }, (_, row) => Array.from({ length: count }, (_, i) => items[row * count + i]));
  const { gap, columnGap = gap } = (layout ?? {}) as { gap?: number; columnGap?: number };
  const measure = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
    onLayout?.(event);
  };
  return (
    <View style={[layout, style]} onLayout={measure} {...props}>
      {count === 1
        ? items
        : rows.map((row, i) => (
            <View key={i} style={{ flexDirection: "row", columnGap }}>
              {row.map((item, at) => (
                <View key={at} style={{ flex: 1 }}>
                  {item}
                </View>
              ))}
            </View>
          ))}
    </View>
  );
}
