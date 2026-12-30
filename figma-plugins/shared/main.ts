/** Helpers for a Lite plugin's main thread (the Figma sandbox). The window is `ui.ts`. */

export type Rgb = { r: number; g: number; b: number };

/** Opens the window at the size every Lite plugin uses, following the Figma theme. */
export function openWindow() {
  figma.showUI(__html__, { width: 360, height: 640, themeColors: true });
}

/** Sends a message to the window. */
export const post = (type: string, data: Record<string, unknown> = {}) => figma.ui.postMessage({ type, ...data });

/**
 * Routes window messages to handlers. A handler that throws shows the error in the window (`error`), so the plugin
 * never fails silently.
 */
export function route(handlers: Record<string, (msg: Record<string, unknown>) => unknown>) {
  figma.ui.onmessage = async (msg: Record<string, unknown> & { type: string }) => {
    const handler = handlers[msg.type];
    if (!handler) return;
    try {
      await handler(msg);
    } catch (e) {
      post("error", { message: e instanceof Error ? e.message : String(e) });
    }
  };
}

const channel = (v: number) =>
  Math.round(Math.min(1, Math.max(0, v)) * 255)
    .toString(16)
    .padStart(2, "0");
export const hex = (c: Rgb) => `#${channel(c.r)}${channel(c.g)}${channel(c.b)}`.toUpperCase();
/** The hex of a variable's color; a see-through one, such as `material/scrim`, keeps its opacity (`#00000066`). */
export const hexAlpha = (c: Rgb & { a?: number }) => `${hex(c)}${c.a !== undefined && c.a < 1 ? channel(c.a).toUpperCase() : ""}`;

/** `Card / Caption`: the layer's parent and its own name, as the designs list layers. */
export function layerPath(node: BaseNode) {
  const parent = node.parent;
  return parent && parent.type !== "PAGE" && parent.type !== "DOCUMENT" ? `${parent.name} / ${node.name}` : node.name;
}

/** The nodes and every descendant, depth first. */
export function* walk(nodes: readonly SceneNode[]): Generator<SceneNode> {
  for (const node of nodes) {
    yield node;
    if ("children" in node) yield* walk(node.children);
  }
}

/** Selects the nodes (by id) and scrolls them into view. */
export async function selectNodes(ids: string[]) {
  const nodes = (await Promise.all(ids.map((id) => figma.getNodeByIdAsync(id)))).filter(
    (n): n is SceneNode => !!n && n.type !== "PAGE" && n.type !== "DOCUMENT",
  );
  if (!nodes.length) return 0;
  const page = nodes[0].parent && findPage(nodes[0]);
  if (page && page !== figma.currentPage) await figma.setCurrentPageAsync(page);
  figma.currentPage.selection = nodes.filter((n) => findPage(n) === figma.currentPage);
  figma.viewport.scrollAndZoomIntoView(figma.currentPage.selection);
  return figma.currentPage.selection.length;
}

export function findPage(node: BaseNode): PageNode | null {
  let n: BaseNode | null = node;
  while (n && n.type !== "PAGE") n = n.parent;
  return n;
}

/** The first visible solid paint of a fill list, with its opacity. */
export function solidOf(paints: ReadonlyArray<Paint> | typeof figma.mixed | undefined) {
  if (!paints || paints === figma.mixed) return null;
  for (let i = paints.length - 1; i >= 0; i--) {
    const p = paints[i];
    if (p.visible === false) continue;
    if (p.type === "SOLID") return p;
    return null;
  }
  return null;
}
