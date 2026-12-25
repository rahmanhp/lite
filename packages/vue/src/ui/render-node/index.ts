import type { FunctionalComponent, VNodeChild } from "vue";

/** Shows content that comes as data (a cell, an icon, a name): text, a vnode from `h()` or a list of them. */
export const RenderNode: FunctionalComponent<{ node?: VNodeChild }> = (props) => props.node;
RenderNode.props = ["node"];
RenderNode.inheritAttrs = false;
