// Generated from src/code.ts by scripts/build-figma-plugins.ts. Do not edit by hand: run `npm run plugins:build`.
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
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
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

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

  // figma-plugins/state-generator/src/states.ts
  var STATES = ["Hover", "Pressed", "Disabled", "Focus"];
  function variantName(props, state) {
    var _a;
    const key = (_a = Object.keys(props).find((k) => k.toLowerCase() === "state")) != null ? _a : "State";
    return Object.entries(__spreadProps(__spreadValues({}, props), { [key]: state })).map(([k, v]) => `${k}=${v}`).join(", ");
  }
  function existingStates(names) {
    const found = /* @__PURE__ */ new Set();
    for (const name of names) {
      const match = /(?:^|,\s*)state=([^,]+)/i.exec(name);
      if (match) found.add(match[1].trim().toLowerCase());
    }
    return found;
  }

  // figma-plugins/state-generator/src/code.ts
  openWindow();
  var GAP = 24;
  function target() {
    var _a, _b, _c;
    const [node] = figma.currentPage.selection;
    if (figma.currentPage.selection.length !== 1 || !node) return { error: "" };
    if (node.type === "INSTANCE") return { error: "This is an instance. Select its main component to add states." };
    const parent = node.type === "COMPONENT" && ((_a = node.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" ? node.parent : null;
    const set = node.type === "COMPONENT_SET" ? node : parent;
    if (set) {
      const variants = set.children.filter((c) => c.type === "COMPONENT");
      const base = (_c = (_b = node.type === "COMPONENT" ? node : null) != null ? _b : variants.find((v) => /state=default/i.test(v.name))) != null ? _c : variants[0];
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
      existing: STATES.filter((s) => has.has(s.toLowerCase()))
    });
  }
  route({
    create(msg) {
      var _a, _b;
      const t = target();
      if ("error" in t) throw new Error(t.error || "Select a component first.");
      const states = msg.states;
      const componentName = t.set ? t.set.name : t.base.name;
      const props = t.set ? (_a = t.base.variantProperties) != null ? _a : {} : {};
      for (const v of t.variants) if (!existingStates([v.name]).size) v.name = variantName(t.set ? (_b = v.variantProperties) != null ? _b : {} : {}, "Default");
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
    }
  });
  figma.on("selectionchange", read);
  read();
})();
