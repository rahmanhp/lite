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
  var channel = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0");
  var hex = (c) => `#${channel(c.r)}${channel(c.g)}${channel(c.b)}`.toUpperCase();
  var hexAlpha = (c) => `${hex(c)}${c.a !== void 0 && c.a < 1 ? channel(c.a).toUpperCase() : ""}`;

  // figma-plugins/token-export/src/format.ts
  function tokenType(name, resolved, scopes) {
    if (resolved === "COLOR") return "color";
    if (resolved === "BOOLEAN") return "boolean";
    if (resolved === "STRING") return scopes.includes("FONT_FAMILY") ? "fontFamily" : "string";
    if (/^(motion|duration)\//i.test(name)) return "duration";
    if (scopes.includes("FONT_WEIGHT")) return "fontWeight";
    return scopes.includes("OPACITY") || scopes.includes("LINE_HEIGHT") ? "number" : "dimension";
  }
  var unitOf = (type) => type === "duration" ? "ms" : type === "dimension" ? "px" : "";

  // figma-plugins/token-export/src/code.ts
  openWindow();
  async function read() {
    const collections = await figma.variables.getLocalVariableCollectionsAsync();
    const variables = await figma.variables.getLocalVariablesAsync();
    const names = /* @__PURE__ */ new Map();
    for (const v of variables) names.set(v.id, v.name);
    const value = async (v, raw) => {
      var _a, _b, _c;
      if (typeof raw === "object" && raw && "type" in raw && raw.type === "VARIABLE_ALIAS") {
        const name = (_c = (_b = names.get(raw.id)) != null ? _b : (_a = await figma.variables.getVariableByIdAsync(raw.id)) == null ? void 0 : _a.name) != null ? _c : "unknown";
        return { kind: "alias", name };
      }
      if (typeof raw === "object" && raw && "r" in raw) return { kind: "color", hex: hexAlpha(raw) };
      if (typeof raw === "number") return { kind: "number", value: raw, unit: unitOf(tokenType(v.name, v.resolvedType, v.scopes)) };
      if (typeof raw === "boolean") return { kind: "boolean", value: raw };
      return { kind: "string", value: String(raw) };
    };
    const out = [];
    for (const c of collections) {
      const own = variables.filter((v) => v.variableCollectionId === c.id);
      if (!own.length) continue;
      out.push({
        name: c.name,
        modes: c.modes.map((m) => ({ id: m.modeId, name: m.name })),
        variables: await Promise.all(
          own.map(async (v) => ({
            name: v.name,
            type: tokenType(v.name, v.resolvedType, v.scopes),
            values: Object.fromEntries(await Promise.all(c.modes.map(async (m) => [m.modeId, await value(v, v.valuesByMode[m.modeId])])))
          }))
        )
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
    }
  });
})();
