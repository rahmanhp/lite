// Generated from src/code.ts by scripts/build-figma-plugins.ts. Do not edit by hand: run `npm run plugins:build`.
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __knownSymbol = (name, symbol) => (symbol = Symbol[name]) ? symbol : Symbol.for("Symbol." + name);
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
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
  var __await = function(promise, isYieldStar) {
    this[0] = promise;
    this[1] = isYieldStar;
  };
  var __yieldStar = (value) => {
    var obj = value[__knownSymbol("asyncIterator")], isAwait = false, method, it = {};
    if (obj == null) {
      obj = value[__knownSymbol("iterator")]();
      method = (k) => it[k] = (x) => obj[k](x);
    } else {
      obj = obj.call(value);
      method = (k) => it[k] = (v) => {
        if (isAwait) {
          isAwait = false;
          if (k === "throw") throw v;
          return v;
        }
        isAwait = true;
        return {
          done: false,
          value: new __await(new Promise((resolve) => {
            var x = obj[k](v);
            if (!(x instanceof Object)) __typeError("Object expected");
            resolve(x);
          }), 1)
        };
      };
    }
    return it[__knownSymbol("iterator")] = () => it, method("next"), "throw" in obj ? method("throw") : it.throw = (x) => {
      throw x;
    }, "return" in obj && method("return"), it;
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
  function* walk(nodes) {
    for (const node of nodes) {
      yield node;
      if ("children" in node) yield* __yieldStar(walk(node.children));
    }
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

  // figma-plugins/file-cleanup/src/usage.ts
  function collect(value, used) {
    if (!value || typeof value !== "object") return;
    const { type, id, variableId } = value;
    if (type === "VARIABLE_ALIAS" && typeof id === "string") used.add(id);
    if (typeof variableId === "string") used.add(variableId);
    for (const child of Object.values(value)) collect(child, used);
  }
  var HOLDERS = [
    "boundVariables",
    "fills",
    "strokes",
    "effects",
    "layoutGrids",
    "backgrounds",
    "reactions",
    "animationStyles",
    "manualKeyframeTracks"
  ];
  function collectNode(node, used) {
    var _a;
    for (const key of HOLDERS) if (key in node) collect(node[key], used);
    if (node.type === "INSTANCE") collect(node.componentProperties, used);
    if (node.type === "COMPONENT_SET" || node.type === "COMPONENT" && ((_a = node.parent) == null ? void 0 : _a.type) !== "COMPONENT_SET")
      collect(node.componentPropertyDefinitions, used);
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
  var isPrivate = (v) => v.getPublishStatusAsync().then(
    (status) => status === "UNPUBLISHED",
    () => false
  );
  async function scan(scope) {
    if (scope === "all") await figma.loadAllPagesAsync();
    const pages = scope === "all" ? figma.root.children : [figma.currentPage];
    const result = { hidden: { ids: [], pages: 0 }, empty: { ids: [], pages: 0 }, styles: { ids: [], pages: 0 }, variables: { ids: [], pages: 0 }, unsure: false };
    const usedVariables = /* @__PURE__ */ new Set();
    const read = (node) => {
      if (scope !== "all") return;
      try {
        collectNode(node, usedVariables);
      } catch (e) {
        result.unsure = true;
      }
    };
    for (const page of pages) {
      let hiddenHere = false;
      let emptyHere = false;
      const visit = (node, hiddenParent) => {
        read(node);
        const inside = insideInstance(node);
        if (!node.visible && !hiddenParent && !inside) {
          result.hidden.ids.push(node.id);
          hiddenHere = true;
        }
        if (node.type === "FRAME" && node.children.length === 0 && !hasPaint(node) && !inside) {
          result.empty.ids.push(node.id);
          emptyHere = true;
        }
        if (node.type === "INSTANCE") {
          if (scope === "all") for (const child of walk(node.children)) read(child);
        } else if ("children" in node) for (const child of node.children) visit(child, hiddenParent || !node.visible);
      };
      read(page);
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
      if (style.type === "EFFECT") collect(style.effects, usedVariables);
      if (style.type === "GRID") collect(style.layoutGrids, usedVariables);
      if ((await style.getStyleConsumersAsync()).length === 0) result.styles.ids.push(style.id);
    }
    if ("getLocalCustomAnimationStylesAsync" in figma) for (const style of await figma.getLocalCustomAnimationStylesAsync()) collect(style.animationEntries, usedVariables);
    for (const c of await figma.variables.getLocalVariableCollectionsAsync()) if ("variableOverrides" in c) collect(c.variableOverrides, usedVariables);
    const variables = await figma.variables.getLocalVariablesAsync();
    for (const v of variables) for (const value of Object.values(v.valuesByMode)) collect(value, usedVariables);
    if (result.unsure) return result;
    for (const v of variables) if (!usedVariables.has(v.id) && await isPrivate(v)) result.variables.ids.push(v.id);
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
