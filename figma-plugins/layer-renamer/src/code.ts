import { openWindow, post, route } from "../../shared/main";
import type { LayerInfo } from "./rename";

openWindow();

/** The variant properties of a component in a set, or of an instance's main component. */
async function componentOf(node: SceneNode) {
  const main = node.type === "INSTANCE" ? await node.getMainComponentAsync() : node.type === "COMPONENT" ? node : null;
  if (!main) return { component: "", props: {} as Record<string, string> };
  const set = main.parent?.type === "COMPONENT_SET" ? main.parent : null;
  return { component: set ? set.name : main.name, props: (set ? main.variantProperties : null) ?? {} };
}

async function read() {
  const layers: (LayerInfo & { id: string })[] = [];
  let index = 0;
  for (const node of figma.currentPage.selection) {
    const { component, props } = await componentOf(node);
    const stateKey = Object.keys(props).find((k) => k.toLowerCase() === "state");
    layers.push({
      id: node.id,
      name: node.name,
      parent: node.parent && node.parent.type !== "PAGE" ? node.parent.name : "",
      component,
      state: stateKey ? props[stateKey] : "",
      variant: Object.entries(props)
        .filter(([k]) => k !== stateKey)
        .map(([, v]) => v)
        .join(", "),
      index: ++index,
    });
  }
  post("layers", { layers });
}

route({
  async rename(msg) {
    let renamed = 0;
    for (const { id, name } of msg.names as { id: string; name: string }[]) {
      const node = await figma.getNodeByIdAsync(id);
      if (node && "name" in node && name && node.name !== name) {
        node.name = name;
        renamed++;
      }
    }
    figma.commitUndo();
    figma.notify(`Renamed ${renamed} layer${renamed === 1 ? "" : "s"}`);
    await read();
  },
  cancel() {
    figma.closePlugin();
  },
});
figma.on("selectionchange", read);
read();
