// Generated from src/code.ts by scripts/build-figma-plugins.ts. Do not edit by hand: run `npm run plugins:build`.
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };

  // figma-plugins/shared/main.ts
  function openWindow() {
    figma.showUI(__html__, { width: 360, height: 640, themeColors: true });
  }
  var post = (type, data = {}) => figma.ui.postMessage(__spreadValues({ type }, data));
  function route(handlers) {
    figma.ui.onmessage = async (msg) => {
      const handler = handlers[msg.type];
      if (!handler) return;
      try {
        await handler(msg);
      } catch (e) {
        post("error", { message: e instanceof Error ? e.message : String(e) });
      }
    };
  }

  // figma-plugins/theme-designer/src/code.ts
  var COLLECTION = "Lite theme";
  openWindow();
  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16 & 255) / 255, g: (n >> 8 & 255) / 255, b: (n & 255) / 255 };
  }
  route({
    /** Creates (or updates) the "Lite theme" collection: Light and Dark modes, one `color/<role>` variable per role. */
    async create(msg) {
      const theme = msg.theme;
      const collections = await figma.variables.getLocalVariableCollectionsAsync();
      let collection = collections.find((c) => c.name === COLLECTION);
      if (!collection) {
        collection = figma.variables.createVariableCollection(COLLECTION);
        collection.renameMode(collection.modes[0].modeId, "Light");
        collection.addMode("Dark");
      }
      const modeId = (name) => {
        const found = collection.modes.find((m) => m.name.toLowerCase() === name);
        return found ? found.modeId : collection.addMode(name === "light" ? "Light" : "Dark");
      };
      const light = modeId("light");
      const dark = modeId("dark");
      const existing = new Map(
        (await figma.variables.getLocalVariablesAsync("COLOR")).filter((v) => v.variableCollectionId === collection.id).map((v) => [v.name, v])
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
    }
  });
})();
