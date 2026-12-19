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

  // figma-plugins/content-filler-id/src/code.ts
  openWindow();
  var texts = () => [...walk(figma.currentPage.selection)].filter((n) => n.type === "TEXT" && !n.locked);
  function read() {
    const layers = texts();
    post("selection", { count: layers.length, names: layers.slice(0, 3).map((l) => l.name) });
  }
  route({
    async fill(msg) {
      const values = msg.values;
      const layers = texts();
      let filled = 0;
      let missing = 0;
      for (const [i, layer] of layers.entries()) {
        if (!values[i]) break;
        if (layer.hasMissingFont) {
          missing++;
          continue;
        }
        const fonts = layer.characters.length ? layer.getRangeAllFontNames(0, layer.characters.length) : [layer.fontName];
        await Promise.all(fonts.map((f) => figma.loadFontAsync(f)));
        layer.characters = values[i];
        filled++;
      }
      figma.commitUndo();
      figma.notify(`Filled ${filled} layer${filled === 1 ? "" : "s"}`);
      if (missing) post("error", { message: `${missing} layer${missing === 1 ? " uses a font" : "s use fonts"} this file is missing, so ${missing === 1 ? "it was" : "they were"} skipped.` });
    }
  });
  figma.on("selectionchange", read);
  read();
})();
