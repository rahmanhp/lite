/** Finds the variables a file uses. A place this doesn't know would make a used variable look unused, so it reads widely. */

/** Adds every variable that plain Figma data refers to: aliases at any depth, and the variables prototypes set. */
export function collect(value: unknown, used: Set<string>) {
  if (!value || typeof value !== "object") return;
  const { type, id, variableId } = value as { type?: unknown; id?: unknown; variableId?: unknown };
  if (type === "VARIABLE_ALIAS" && typeof id === "string") used.add(id);
  if (typeof variableId === "string") used.add(variableId);
  for (const child of Object.values(value)) collect(child, used);
}

/** Every layer property that can hold a variable. Layers without one just skip it. */
const HOLDERS = [
  "boundVariables",
  "fills",
  "strokes",
  "effects",
  "layoutGrids",
  "backgrounds",
  "reactions",
  "animationStyles",
  "manualKeyframeTracks",
] as const;

/** Adds the variables one layer or page uses itself, not its children. */
export function collectNode(node: BaseNode, used: Set<string>) {
  for (const key of HOLDERS) if (key in node) collect((node as unknown as Record<string, unknown>)[key], used);
  if (node.type === "INSTANCE") collect(node.componentProperties, used);
  // A variant has no definitions of its own: they are on its set.
  if (node.type === "COMPONENT_SET" || (node.type === "COMPONENT" && node.parent?.type !== "COMPONENT_SET"))
    collect(node.componentPropertyDefinitions, used);
}
