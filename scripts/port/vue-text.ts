import { parse } from "@vue/compiler-sfc";
import { NodeTypes, type ElementNode, type TemplateChildNode } from "@vue/compiler-dom";

const BLOCK = /^(div|p|h[1-6]|li|ul|ol|dl|dt|dd|td|th|tr|table|caption|figure|figcaption|section|header|footer|article|main|nav|aside|label|button|legend|fieldset|option|textarea|pre|form|blockquote|title|text|template)$/;
const classOf = (node: ElementNode) =>
  node.props.map((p) => (p.type === NodeTypes.ATTRIBUTE ? (p.name === "class" ? (p.value?.content ?? "") : "") : p.type === NodeTypes.DIRECTIVE && p.exp && "content" in p.exp ? p.exp.content : "")).join(" ");
const isFlex = (node?: ElementNode) => Boolean(node && /\b(inline-)?(flex|grid)\b/.test(classOf(node)));

/** Every text of a template with the spaces that can be seen: those at the edge of a block or a flex item cannot. */
function texts(source: string) {
  const out: string[] = [];
  const root = parse(source, { ignoreEmpty: true }).descriptor.template?.ast;
  const visit = (children: TemplateChildNode[], parent?: ElementNode, grandparent?: ElementNode) => {
    const nodes = children.filter((c) => c.type !== NodeTypes.COMMENT);
    const edge = !parent || BLOCK.test(parent.tag) || /^[A-Z]/.test(parent.tag) || parent.tag === "component" || isFlex(parent) || isFlex(grandparent) || /\b(block|inline-block|truncate|sr-only|absolute)\b/.test(classOf(parent));
    nodes.forEach((node, i) => {
      if (node.type === NodeTypes.TEXT) {
        let text = node.content;
        if (i === 0 && edge) text = text.trimStart();
        if (i === nodes.length - 1 && edge) text = text.trimEnd();
        if (isFlex(parent)) {
          if (nodes[i - 1]?.type === NodeTypes.ELEMENT) text = text.trimStart();
          if (nodes[i + 1]?.type === NodeTypes.ELEMENT) text = text.trimEnd();
        }
        if (text) out.push(text);
      } else if (node.type === NodeTypes.INTERPOLATION) out.push("{{}}");
      else if (node.type === NodeTypes.ELEMENT) {
        out.push(`<${node.tag}>`);
        visit(node.children, node.tag === "template" ? (parent ?? node) : node, parent);
      }
    });
  };
  if (root) visit(root.children as unknown as TemplateChildNode[]);
  return out.join("");
}

export function sameText(a: string, b: string) {
  try {
    return texts(a) === texts(b);
  } catch {
    return false;
  }
}
