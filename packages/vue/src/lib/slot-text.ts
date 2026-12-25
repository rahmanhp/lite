import { Comment, Fragment, isVNode, type Slots, Text } from "vue";

function textOf(node: unknown): string {
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (!isVNode(node) || node.type === Comment) return "";
  return node.type === Text || node.type === Fragment || typeof node.type === "string" ? textOf(node.children) : "";
}

/** The text inside a component, for effects that work letter by letter. Call it in the template or in a watcher. */
export const slotText = (slots: Slots) => textOf(slots.default?.()).trim();
