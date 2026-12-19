import { openWindow, post, route } from "../../shared/main";

const COLLECTION = "Lite theme";

openWindow();

function rgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

route({
  /** Creates (or updates) the "Lite theme" collection: Light and Dark modes, one `color/<role>` variable per role. */
  async create(msg) {
    const theme = msg.theme as { light: Record<string, string>; dark: Record<string, string> };
    const collections = await figma.variables.getLocalVariableCollectionsAsync();
    let collection = collections.find((c) => c.name === COLLECTION);
    if (!collection) {
      collection = figma.variables.createVariableCollection(COLLECTION);
      collection.renameMode(collection.modes[0].modeId, "Light");
      collection.addMode("Dark");
    }
    const modeId = (name: string) => {
      const found = collection!.modes.find((m) => m.name.toLowerCase() === name);
      return found ? found.modeId : collection!.addMode(name === "light" ? "Light" : "Dark");
    };
    const light = modeId("light");
    const dark = modeId("dark");
    const existing = new Map(
      (await figma.variables.getLocalVariablesAsync("COLOR")).filter((v) => v.variableCollectionId === collection!.id).map((v) => [v.name, v]),
    );
    let created = 0;
    for (const role of Object.keys(theme.light)) {
      const name = `color/${role}`;
      let variable = existing.get(name);
      if (!variable) {
        variable = figma.variables.createVariable(name, collection, "COLOR");
        created++;
      }
      variable.setValueForMode(light, rgb(theme.light[role]));
      variable.setValueForMode(dark, rgb(theme.dark[role]));
    }
    const total = Object.keys(theme.light).length;
    figma.notify(created ? `Created ${created} variables in ${COLLECTION}` : `Updated ${total} variables in ${COLLECTION}`);
    post("done");
  },
});
