import { hex, openWindow, post, route } from "../../shared/main";
import type { ExportCollection, Value } from "./format";

openWindow();

/** Scopes whose numbers have no unit. */
const UNITLESS: VariableScope[] = ["OPACITY", "FONT_WEIGHT", "LINE_HEIGHT"];

async function read(): Promise<ExportCollection[]> {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const variables = await figma.variables.getLocalVariablesAsync();
  const names = new Map<string, string>();
  for (const v of variables) names.set(v.id, v.name);
  const value = async (v: Variable, raw: VariableValue): Promise<Value> => {
    if (typeof raw === "object" && raw && "type" in raw && raw.type === "VARIABLE_ALIAS") {
      const name = names.get(raw.id) ?? (await figma.variables.getVariableByIdAsync(raw.id))?.name ?? "unknown";
      return { kind: "alias", name };
    }
    if (typeof raw === "object" && raw && "r" in raw) return { kind: "color", hex: hex(raw) };
    if (typeof raw === "number") return { kind: "number", value: raw, unit: v.scopes.some((s) => UNITLESS.includes(s)) ? "" : "px" };
    if (typeof raw === "boolean") return { kind: "boolean", value: raw };
    return { kind: "string", value: String(raw) };
  };
  const out: ExportCollection[] = [];
  for (const c of collections) {
    const own = variables.filter((v) => v.variableCollectionId === c.id);
    if (!own.length) continue;
    out.push({
      name: c.name,
      modes: c.modes.map((m) => ({ id: m.modeId, name: m.name })),
      variables: await Promise.all(
        own.map(async (v) => ({
          name: v.name,
          type: v.resolvedType === "COLOR" ? "color" : v.resolvedType === "FLOAT" ? "number" : v.resolvedType === "BOOLEAN" ? "boolean" : "string",
          values: Object.fromEntries(await Promise.all(c.modes.map(async (m) => [m.modeId, await value(v, v.valuesByMode[m.modeId])]))),
        })),
      ),
    });
  }
  return out;
}

route({
  async load() {
    post("collections", { collections: await read() });
  },
  notify(msg) {
    figma.notify(String(msg.text), { error: Boolean(msg.error) });
  },
});
