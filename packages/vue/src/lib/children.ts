import { cloneVNode, Comment, Fragment, type FunctionalComponent, h, isVNode, type Slot, Text, type VNode } from "vue";

/** The elements in a slot as a flat list: fragments (`v-for`) opened, comments and empty text left out. */
export function childrenOf(slot: Slot | undefined): VNode[] {
  const flat = (nodes: unknown): VNode[] =>
    Array.isArray(nodes)
      ? nodes.flatMap(flat)
      : !isVNode(nodes) || nodes.type === Comment || (nodes.type === Text && !String(nodes.children).trim())
        ? []
        : nodes.type === Fragment
          ? flat(nodes.children)
          : [nodes];
  return flat(slot?.());
}

/** Whether a slot holds anything: a `v-if` in it can leave it empty. */
export const isFilled = (slot: Slot | undefined) => childrenOf(slot).length > 0;

/** Whether a slot is only text. */
export const isText = (slot: Slot | undefined) => isFilled(slot) && childrenOf(slot).every((node) => node.type === Text);

/**
 * An element with parts of its own (`before`) and what the caller puts in. With `asChild` the child in the default slot
 * becomes the element, with those parts in front of what it already holds.
 */
export const Wrap: FunctionalComponent<{ as: string; asChild?: boolean }> = (props, { attrs, slots }) => {
  if (!props.asChild) return h(props.as, attrs, [slots.before?.(), slots.default?.()]);
  const [child] = childrenOf(slots.default);
  if (!child) return null;
  const element = cloneVNode(child, attrs);
  const { children } = child;
  if (typeof child.type === "string") return h(child.type, element.props, [slots.before?.(), children as VNode[]]);
  const inner = children && typeof children === "object" && !Array.isArray(children) ? children.default : undefined;
  return h(child.type as FunctionalComponent, element.props, {
    default: (...args: unknown[]) => [slots.before?.(), typeof inner === "function" ? inner(...args) : inner],
  });
};
Wrap.props = { as: String, asChild: Boolean } as never;
Wrap.inheritAttrs = false;
