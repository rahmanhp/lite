import { hex, layerPath, openWindow, post, route, selectNodes, walk } from "../../shared/main";

openWindow();

type Finding = { id: string; kind: "instance" | "color"; name: string; detail: string };

/** Local color variables by hex (first mode), for suggestions. */
async function colorVariables() {
  const byHex = new Map<string, string>();
  for (const v of await figma.variables.getLocalVariablesAsync("COLOR")) {
    const collection = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
    if (!collection) continue;
    let value = v.valuesByMode[collection.defaultModeId];
    for (let i = 0; i < 5 && value && typeof value === "object" && "type" in value && value.type === "VARIABLE_ALIAS"; i++) {
      const target = await figma.variables.getVariableByIdAsync(value.id);
      const targetCollection = target && (await figma.variables.getVariableCollectionByIdAsync(target.variableCollectionId));
      value = target && targetCollection ? target.valuesByMode[targetCollection.defaultModeId] : undefined!;
    }
    if (value && typeof value === "object" && "r" in value) {
      // A see-through variable, such as material/scrim, never matches a solid color.
      if ("a" in value && value.a < 1) continue;
      const key = hex(value);
      if (!byHex.has(key) || v.name.startsWith("color/")) byHex.set(key, v.name);
    }
  }
  return byHex;
}

const insideInstance = (node: BaseNode) => {
  for (let n = node.parent; n && n.type !== "PAGE"; n = n.parent) if (n.type === "INSTANCE") return true;
  return false;
};

async function check() {
  const scope = figma.currentPage.selection.length ? figma.currentPage.selection : figma.currentPage.children;
  const variables = await colorVariables();
  const findings: Finding[] = [];
  for (const node of walk(scope)) {
    if (node.type === "FRAME" && node.detachedInfo) {
      const main = node.detachedInfo.type === "local" ? await figma.getNodeByIdAsync(node.detachedInfo.componentId) : null;
      findings.push({ id: node.id, kind: "instance", name: layerPath(node), detail: main ? `Detached from ${main.name}` : "Detached from a library component" });
    }
    if (node.type === "INSTANCE" || insideInstance(node)) continue;
    for (const key of ["fills", "strokes"] as const) {
      if (!(key in node)) continue;
      const paints = (node as GeometryMixin)[key];
      if (!paints || paints === figma.mixed) continue;
      const loose = (paints as ReadonlyArray<Paint>).find((p): p is SolidPaint => p.type === "SOLID" && p.visible !== false && !p.boundVariables?.color);
      if (!loose) continue;
      const color = hex(loose.color);
      const match = variables.get(color);
      findings.push({
        id: node.id,
        kind: "color",
        name: layerPath(node),
        detail: `${color} ${key === "fills" ? "fill" : "stroke"}${match ? ` · use ${match}` : " · no matching variable"}`,
      });
      break;
    }
  }
  post("results", { findings, variables: variables.size, scope: figma.currentPage.selection.length ? "selection" : "page" });
}

route({
  check,
  async select(msg) {
    await selectNodes(msg.ids as string[]);
  },
});
check();
