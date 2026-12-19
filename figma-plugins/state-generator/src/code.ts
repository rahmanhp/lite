import { openWindow, post, route } from "../../shared/main";
import { existingStates, STATES, variantName } from "./states";

openWindow();

const GAP = 24;

/** The selected component or set, and the variant new states copy. */
function target() {
  const [node] = figma.currentPage.selection;
  if (figma.currentPage.selection.length !== 1 || !node) return { error: "" as const };
  if (node.type === "INSTANCE") return { error: "This is an instance. Select its main component to add states." };
  const parent = node.type === "COMPONENT" && node.parent?.type === "COMPONENT_SET" ? node.parent : null;
  const set = node.type === "COMPONENT_SET" ? node : parent;
  if (set) {
    const variants = set.children.filter((c): c is ComponentNode => c.type === "COMPONENT");
    const base =
      (node.type === "COMPONENT" ? node : null) ??
      variants.find((v) => /state=default/i.test(v.name)) ??
      variants[0];
    return { set, base, variants };
  }
  if (node.type === "COMPONENT") return { set: null, base: node, variants: [node] };
  return { error: "Select a component or a component set." };
}

function read() {
  const t = target();
  if ("error" in t) {
    post("base", { name: "", states: [], error: t.error });
    return;
  }
  const has = existingStates(t.variants.map((v) => v.name));
  post("base", {
    name: t.set ? `${t.set.name} · ${t.base.name}` : t.base.name,
    states: STATES.filter((s) => !has.has(s.toLowerCase())),
    existing: STATES.filter((s) => has.has(s.toLowerCase())),
  });
}

route({
  create(msg) {
    const t = target();
    if ("error" in t) throw new Error(t.error || "Select a component first.");
    const states = msg.states as string[];
    const componentName = t.set ? t.set.name : t.base.name;
    const props = t.set ? (t.base.variantProperties ?? {}) : {};
    // Every existing variant gets a State; the ones without it are the Default state.
    for (const v of t.variants) if (!existingStates([v.name]).size) v.name = variantName(t.set ? (v.variantProperties ?? {}) : {}, "Default");
    const clones = states.map((state, i) => {
      const clone = t.base.clone();
      clone.name = variantName(props, state);
      if (state === "Disabled") clone.opacity = 0.5;
      clone.x = t.base.x + (t.base.width + GAP) * (i + 1);
      clone.y = t.base.y;
      return clone;
    });
    let set = t.set;
    if (set) {
      for (const clone of clones) {
        set.appendChild(clone);
        clone.y = Math.max(...set.children.map((c) => c.y + c.height)) + GAP;
        clone.x = t.base.x;
      }
    } else {
      const parent = t.base.parent && "appendChild" in t.base.parent ? t.base.parent : figma.currentPage;
      set = figma.combineAsVariants([t.base, ...clones], parent);
      set.name = componentName;
    }
    figma.currentPage.selection = clones;
    figma.commitUndo();
    figma.notify(`Created ${clones.length} variant${clones.length === 1 ? "" : "s"}`);
    read();
  },
  cancel() {
    figma.closePlugin();
  },
});
figma.on("selectionchange", read);
read();
