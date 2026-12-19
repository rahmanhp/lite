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

  // figma-plugins/layer-renamer/src/code.ts
  openWindow();
  async function componentOf(node) {
    var _a, _b;
    const main = node.type === "INSTANCE" ? await node.getMainComponentAsync() : node.type === "COMPONENT" ? node : null;
    if (!main) return { component: "", props: {} };
    const set = ((_a = main.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" ? main.parent : null;
    return { component: set ? set.name : main.name, props: (_b = set ? main.variantProperties : null) != null ? _b : {} };
  }
  async function read() {
    const layers = [];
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
        variant: Object.entries(props).filter(([k]) => k !== stateKey).map(([, v]) => v).join(", "),
        index: ++index
      });
    }
    post("layers", { layers });
  }
  route({
    async rename(msg) {
      let renamed = 0;
      for (const { id, name } of msg.names) {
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
    }
  });
  figma.on("selectionchange", read);
  read();
})();
