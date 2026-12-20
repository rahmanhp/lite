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
  async function selectNodes(ids) {
    const nodes = (await Promise.all(ids.map((id) => figma.getNodeByIdAsync(id)))).filter(
      (n) => !!n && n.type !== "PAGE" && n.type !== "DOCUMENT"
    );
    if (!nodes.length) return 0;
    const page = nodes[0].parent && findPage(nodes[0]);
    if (page && page !== figma.currentPage) await figma.setCurrentPageAsync(page);
    figma.currentPage.selection = nodes.filter((n) => findPage(n) === figma.currentPage);
    figma.viewport.scrollAndZoomIntoView(figma.currentPage.selection);
    return figma.currentPage.selection.length;
  }
  function findPage(node) {
    let n = node;
    while (n && n.type !== "PAGE") n = n.parent;
    return n;
  }

  // figma-plugins/file-cleanup/src/code.ts
  openWindow();
  var insideInstance = (node) => {
    for (let n = node.parent; n && n.type !== "PAGE"; n = n.parent) if (n.type === "INSTANCE" || n.type === "COMPONENT") return true;
    return false;
  };
  var hasPaint = (node) => ["fills", "strokes"].some((k) => {
    const paints = node[k];
    return paints === figma.mixed || Array.isArray(paints) && paints.some((p) => p.visible !== false);
  });
  function collect(bound, used) {
    if (!bound || typeof bound !== "object") return;
    if ("type" in bound && bound.type === "VARIABLE_ALIAS") {
      used.add(bound.id);
      return;
    }
    for (const value of Object.values(bound)) collect(value, used);
  }
  async function scan(scope) {
    if (scope === "all") await figma.loadAllPagesAsync();
    const pages = scope === "all" ? figma.root.children : [figma.currentPage];
    const result = { hidden: { ids: [], pages: 0 }, empty: { ids: [], pages: 0 }, styles: { ids: [], pages: 0 }, variables: { ids: [], pages: 0 } };
    const usedVariables = /* @__PURE__ */ new Set();
    for (const page of pages) {
      let hiddenHere = false;
      let emptyHere = false;
      const visit = (node, hiddenParent) => {
        collect(node.boundVariables, usedVariables);
        if ("fills" in node) collect(node.fills, usedVariables);
        if ("strokes" in node) collect(node.strokes, usedVariables);
        const inside = insideInstance(node);
        if (!node.visible && !hiddenParent && !inside) {
          result.hidden.ids.push(node.id);
          hiddenHere = true;
        }
        if (node.type === "FRAME" && node.children.length === 0 && !hasPaint(node) && !inside) {
          result.empty.ids.push(node.id);
          emptyHere = true;
        }
        if ("children" in node && node.type !== "INSTANCE") for (const child of node.children) visit(child, hiddenParent || !node.visible);
      };
      for (const node of page.children) visit(node, false);
      if (hiddenHere) result.hidden.pages++;
      if (emptyHere) result.empty.pages++;
    }
    if (scope !== "all") return result;
    const styles = [
      ...await figma.getLocalPaintStylesAsync(),
      ...await figma.getLocalTextStylesAsync(),
      ...await figma.getLocalEffectStylesAsync(),
      ...await figma.getLocalGridStylesAsync()
    ];
    for (const style of styles) {
      collect(style.boundVariables, usedVariables);
      if (style.type === "PAINT") collect(style.paints, usedVariables);
      if ((await style.getStyleConsumersAsync()).length === 0) result.styles.ids.push(style.id);
    }
    const variables = await figma.variables.getLocalVariablesAsync();
    for (const v of variables) for (const value of Object.values(v.valuesByMode)) collect(value, usedVariables);
    result.variables.ids = variables.filter((v) => !usedVariables.has(v.id)).map((v) => v.id);
    return result;
  }
  async function check(scope) {
    post("results", { scan: await scan(scope) });
  }
  route({
    async scan(msg) {
      await check(msg.scope);
    },
    async preview(msg) {
      const scanned = await scan(msg.scope);
      const ids = msg.groups.filter((g) => g === "hidden" || g === "empty").flatMap((g) => scanned[g].ids);
      const shown = await selectNodes(ids);
      figma.notify(shown ? `Selected ${shown} layer${shown === 1 ? "" : "s"} on this page` : "Styles and variables have no layers to show");
    },
    async clean(msg) {
      const scanned = await scan(msg.scope);
      let removed = 0;
      for (const group of msg.groups) {
        for (const id of scanned[group].ids) {
          const item = group === "styles" ? await figma.getStyleByIdAsync(id) : group === "variables" ? await figma.variables.getVariableByIdAsync(id) : await figma.getNodeByIdAsync(id);
          if (item) {
            item.remove();
            removed++;
          }
        }
      }
      figma.commitUndo();
      figma.notify(`Removed ${removed} item${removed === 1 ? "" : "s"}. Undo brings ${removed === 1 ? "it" : "them"} back.`);
      await check(msg.scope);
    }
  });
})();
