import { openWindow, post, route, selectNodes, walk } from "../../shared/main";
import { collect, collectNode } from "./usage";

openWindow();

type Group = "hidden" | "empty" | "styles" | "variables";
type Scan = Record<Group, { ids: string[]; pages: number }> & { unsure: boolean };

const insideInstance = (node: BaseNode) => {
  for (let n = node.parent; n && n.type !== "PAGE"; n = n.parent) if (n.type === "INSTANCE" || n.type === "COMPONENT") return true;
  return false;
};

const hasPaint = (node: SceneNode) =>
  ["fills", "strokes"].some((k) => {
    const paints = (node as GeometryMixin)[k as "fills"];
    return paints === figma.mixed || (Array.isArray(paints) && paints.some((p) => p.visible !== false));
  });

type Scope = "page" | "all";

/** Whether only this file can use the variable. When Figma can't say, it counts as published. */
const isPrivate = (v: Variable) =>
  v.getPublishStatusAsync().then(
    (status) => status === "UNPUBLISHED",
    () => false,
  );

/**
 * This page: hidden layers and empty frames on the current page only, which is quick. All pages: every page, plus
 * local styles no layer uses and variables nothing refers to (both need the whole file, so they are skipped on one
 * page). A variable counts as used when anything refers to it, layers inside instances included. When a layer can't be
 * read, no variable is offered, and one that is published to a library never is: another file may use it.
 */
async function scan(scope: Scope): Promise<Scan> {
  if (scope === "all") await figma.loadAllPagesAsync();
  const pages = scope === "all" ? figma.root.children : [figma.currentPage];
  const result: Scan = { hidden: { ids: [], pages: 0 }, empty: { ids: [], pages: 0 }, styles: { ids: [], pages: 0 }, variables: { ids: [], pages: 0 }, unsure: false };
  const usedVariables = new Set<string>();
  const read = (node: BaseNode) => {
    if (scope !== "all") return;
    try {
      collectNode(node, usedVariables);
    } catch {
      result.unsure = true;
    }
  };
  for (const page of pages) {
    let hiddenHere = false;
    let emptyHere = false;
    const visit = (node: SceneNode, hiddenParent: boolean) => {
      read(node);
      const inside = insideInstance(node);
      if (!node.visible && !hiddenParent && !inside) {
        result.hidden.ids.push(node.id);
        hiddenHere = true;
      }
      if (node.type === "FRAME" && node.children.length === 0 && !hasPaint(node) && !inside) {
        result.empty.ids.push(node.id);
        emptyHere = true;
      }
      if (node.type === "INSTANCE") {
        // Its layers belong to the component, so they are never cleaned, but an override can be a variable's only use.
        if (scope === "all") for (const child of walk(node.children)) read(child);
      } else if ("children" in node) for (const child of node.children) visit(child, hiddenParent || !node.visible);
    };
    read(page);
    for (const node of page.children) visit(node, false);
    if (hiddenHere) result.hidden.pages++;
    if (emptyHere) result.empty.pages++;
  }
  if (scope !== "all") return result;
  const styles = [
    ...(await figma.getLocalPaintStylesAsync()),
    ...(await figma.getLocalTextStylesAsync()),
    ...(await figma.getLocalEffectStylesAsync()),
    ...(await figma.getLocalGridStylesAsync()),
  ];
  for (const style of styles) {
    collect(style.boundVariables, usedVariables);
    if (style.type === "PAINT") collect(style.paints, usedVariables);
    if (style.type === "EFFECT") collect(style.effects, usedVariables);
    if (style.type === "GRID") collect(style.layoutGrids, usedVariables);
    if ((await style.getStyleConsumersAsync()).length === 0) result.styles.ids.push(style.id);
  }
  // Figma versions without Motion have no animation styles to read.
  if ("getLocalCustomAnimationStylesAsync" in figma) for (const style of await figma.getLocalCustomAnimationStylesAsync()) collect(style.animationEntries, usedVariables);
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) if ("variableOverrides" in c) collect(c.variableOverrides, usedVariables);
  const variables = await figma.variables.getLocalVariablesAsync();
  for (const v of variables) for (const value of Object.values(v.valuesByMode)) collect(value, usedVariables);
  if (result.unsure) return result;
  for (const v of variables) if (!usedVariables.has(v.id) && (await isPrivate(v))) result.variables.ids.push(v.id);
  return result;
}

async function check(scope: Scope) {
  post("results", { scan: await scan(scope) });
}

route({
  async scan(msg) {
    await check(msg.scope as Scope);
  },
  async preview(msg) {
    const scanned = await scan(msg.scope as Scope);
    const ids = (msg.groups as Group[]).filter((g) => g === "hidden" || g === "empty").flatMap((g) => scanned[g].ids);
    const shown = await selectNodes(ids);
    figma.notify(shown ? `Selected ${shown} layer${shown === 1 ? "" : "s"} on this page` : "Styles and variables have no layers to show");
  },
  async clean(msg) {
    const scanned = await scan(msg.scope as Scope);
    let removed = 0;
    for (const group of msg.groups as Group[]) {
      for (const id of scanned[group].ids) {
        const item =
          group === "styles" ? await figma.getStyleByIdAsync(id) : group === "variables" ? await figma.variables.getVariableByIdAsync(id) : await figma.getNodeByIdAsync(id);
        if (item) {
          item.remove();
          removed++;
        }
      }
    }
    figma.commitUndo();
    figma.notify(`Removed ${removed} item${removed === 1 ? "" : "s"}. Undo brings ${removed === 1 ? "it" : "them"} back.`);
    await check(msg.scope as Scope);
  },
});
