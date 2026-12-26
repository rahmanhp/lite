import { cloneElement, isValidElement, type ComponentRef, type ReactElement, type ReactNode, type Ref } from "react";
import { View, type GestureResponderEvent } from "react-native";
import { ALIGN } from "@/lib/style";
import { Pressable, type PressableProps } from "@/components/ui/pressable";

export type ViewRef = ComponentRef<typeof View>;
type Press = (event: GestureResponderEvent) => void;
export type TriggerProps = PressableProps & {
  /** Uses the child, such as a Button, instead of putting a pressable around it. */
  asChild?: boolean;
};

/** The part that opens something. Also gives the overlay a view to stand next to. */
export function Trigger({ asChild, children, onPress, expanded, anchor, ...props }: TriggerProps & { expanded?: boolean; anchor?: Ref<ViewRef> }) {
  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ onPress?: Press | null; children?: ReactNode; self?: keyof typeof ALIGN }>;
    return (
      <View ref={anchor} collapsable={false} style={{ alignSelf: ALIGN[child.props.self ?? "start"] }}>
        {cloneElement(child, {
          ...props,
          ...child.props,
          ...(expanded !== undefined && { "aria-expanded": expanded }),
          onPress: (event: GestureResponderEvent) => {
            child.props.onPress?.(event);
            onPress?.(event);
          },
        })}
      </View>
    );
  }
  return (
    <Pressable ref={anchor} aria-expanded={expanded} onPress={onPress} {...props}>
      {children}
    </Pressable>
  );
}
