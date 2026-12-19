import { layerPath, openWindow, post, route, selectNodes, walk } from "../../shared/main";
import { nearest, onScale, PROPS, SCALE, type Prop } from "./spacing";

openWindow();

type Issue = { prop: Prop; value: number; fix: number };
type AutoLayout = Extract<SceneNode, { layoutMode: string }>;
type Finding = { id: string; name: string; issues: Issue[] };

function issuesOf(node: AutoLayout): Issue[] {
  const issues: Issue[] = [];
  const bound = (node.boundVariables ?? {}) as Record<string, unknown>;
  for (const prop of PROPS) {
    if (bound[prop]) continue;
    if (prop === "itemSpacing" && node.primaryAxisAlignItems === "SPACE_BETWEEN") continue;
    if (prop === "counterAxisSpacing" && node.layoutWrap !== "WRAP") continue;
    const value = node[prop] as number | null;
    if (value == null || onScale(value)) continue;
    issues.push({ prop, value: Math.round(value * 100) / 100, fix: nearest(value) });
  }
  return issues;
}

function check() {
  const findings: Finding[] = [];
  for (const node of walk(figma.currentPage.selection)) {
    if (!("layoutMode" in node) || node.layoutMode === "NONE" || node.type === "INSTANCE") continue;
    const issues = issuesOf(node);
    if (issues.length) findings.push({ id: node.id, name: layerPath(node), issues });
  }
  post("results", { findings, selected: figma.currentPage.selection.length, scale: SCALE });
}

route({
  check,
  async select(msg) {
    await selectNodes(msg.ids as string[]);
  },
  async fix(msg) {
    let fixed = 0;
    for (const id of msg.ids as string[]) {
      const node = await figma.getNodeByIdAsync(id);
      if (!node || !("layoutMode" in node) || node.type === "INSTANCE") continue;
      for (const issue of issuesOf(node)) {
        node[issue.prop] = issue.fix;
        fixed++;
      }
    }
    figma.commitUndo();
    figma.notify(`Fixed ${fixed} value${fixed === 1 ? "" : "s"}`);
    check();
  },
});
figma.on("selectionchange", check);
check();
