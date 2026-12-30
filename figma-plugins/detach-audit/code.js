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
  var channel = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0");
  var hex = (c) => `#${channel(c.r)}${channel(c.g)}${channel(c.b)}`.toUpperCase();
  function layerPath(node) {
    const parent = node.parent;
    return parent && parent.type !== "PAGE" && parent.type !== "DOCUMENT" ? `${parent.name} / ${node.name}` : node.name;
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

  // figma-plugins/detach-audit/src/code.ts
  openWindow();
  async function colorVariables() {
    const byHex = /* @__PURE__ */ new Map();
    for (const v of await figma.variables.getLocalVariablesAsync("COLOR")) {
      const collection = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
      if (!collection) continue;
      let value = v.valuesByMode[collection.defaultModeId];
      for (let i = 0; i < 5 && value && typeof value === "object" && "type" in value && value.type === "VARIABLE_ALIAS"; i++) {
        const target = await figma.variables.getVariableByIdAsync(value.id);
        const targetCollection = target && await figma.variables.getVariableCollectionByIdAsync(target.variableCollectionId);
        value = target && targetCollection ? target.valuesByMode[targetCollection.defaultModeId] : void 0;
      }
      if (value && typeof value === "object" && "r" in value) {
        if ("a" in value && value.a < 1) continue;
        const key = hex(value);
        if (!byHex.has(key) || v.name.startsWith("color/")) byHex.set(key, v.name);
      }
    }
    return byHex;
  }
  var insideInstance = (node) => {
    for (let n = node.parent; n && n.type !== "PAGE"; n = n.parent) if (n.type === "INSTANCE") return true;
    return false;
  };
  async function check() {
    const scope = figma.currentPage.selection.length ? figma.currentPage.selection : figma.currentPage.children;
    const variables = await colorVariables();
    const findings = [];
    for (const node of walk(scope)) {
      if (node.type === "FRAME" && node.detachedInfo) {
        const main = node.detachedInfo.type === "local" ? await figma.getNodeByIdAsync(node.detachedInfo.componentId) : null;
        findings.push({ id: node.id, kind: "instance", name: layerPath(node), detail: main ? `Detached from ${main.name}` : "Detached from a library component" });
      }
      if (node.type === "INSTANCE" || insideInstance(node)) continue;
      for (const key of ["fills", "strokes"]) {
        if (!(key in node)) continue;
        const paints = node[key];
        if (!paints || paints === figma.mixed) continue;
        const loose = paints.find((p) => {
          var _a;
          return p.type === "SOLID" && p.visible !== false && !((_a = p.boundVariables) == null ? void 0 : _a.color);
        });
        if (!loose) continue;
        const color = hex(loose.color);
        const match = variables.get(color);
        findings.push({
          id: node.id,
          kind: "color",
          name: layerPath(node),
          detail: `${color} ${key === "fills" ? "fill" : "stroke"}${match ? ` · use ${match}` : " · no matching variable"}`
        });
        break;
      }
    }
    post("results", { findings, variables: variables.size, scope: figma.currentPage.selection.length ? "selection" : "page" });
  }
  route({
    check,
    async select(msg) {
      await selectNodes(msg.ids);
    }
  });
  check();
})();
