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

  // tokens/dimension.json
  var dimension_default = {
    $description: "Sizes (Figma collection Dimension). Space steps are 4px units: space.4 = 16px = p-4.",
    space: {
      "0": {
        $type: "dimension",
        $value: "0px"
      },
      "1": {
        $type: "dimension",
        $value: "4px"
      },
      "2": {
        $type: "dimension",
        $value: "8px"
      },
      "3": {
        $type: "dimension",
        $value: "12px"
      },
      "4": {
        $type: "dimension",
        $value: "16px"
      },
      "5": {
        $type: "dimension",
        $value: "20px"
      },
      "6": {
        $type: "dimension",
        $value: "24px"
      },
      "8": {
        $type: "dimension",
        $value: "32px"
      },
      "10": {
        $type: "dimension",
        $value: "40px"
      },
      "12": {
        $type: "dimension",
        $value: "48px"
      },
      "16": {
        $type: "dimension",
        $value: "64px"
      },
      "20": {
        $type: "dimension",
        $value: "80px"
      },
      "24": {
        $type: "dimension",
        $value: "96px"
      }
    },
    radius: {
      none: {
        $type: "dimension",
        $value: "0px"
      },
      sm: {
        $type: "dimension",
        $value: "4px"
      },
      md: {
        $type: "dimension",
        $value: "8px"
      },
      lg: {
        $type: "dimension",
        $value: "12px"
      },
      xl: {
        $type: "dimension",
        $value: "16px"
      },
      full: {
        $type: "dimension",
        $value: "9999px"
      }
    },
    border: {
      default: {
        $type: "dimension",
        $value: "1px"
      },
      strong: {
        $type: "dimension",
        $value: "2px"
      }
    },
    breakpoint: {
      sm: {
        $type: "dimension",
        $value: "640px"
      },
      md: {
        $type: "dimension",
        $value: "768px"
      },
      lg: {
        $type: "dimension",
        $value: "1024px"
      },
      xl: {
        $type: "dimension",
        $value: "1280px"
      }
    }
  };

  // figma-plugins/spacing-checker/src/spacing.ts
  var SCALE = Object.values(dimension_default.space).map((t) => parseFloat(t.$value)).filter((v) => v > 0).sort((a, b) => a - b);
  function nearest(value, scale = SCALE) {
    if (value <= 0) return 0;
    let best = scale[0];
    for (const step of scale) if (Math.abs(step - value) <= Math.abs(best - value)) best = step;
    return best;
  }
  var onScale = (value, scale = SCALE) => value === 0 || scale.includes(value);
  var PROPS = ["itemSpacing", "counterAxisSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"];

  // figma-plugins/spacing-checker/src/code.ts
  openWindow();
  function issuesOf(node) {
    var _a;
    const issues = [];
    const bound = (_a = node.boundVariables) != null ? _a : {};
    for (const prop of PROPS) {
      if (bound[prop]) continue;
      if (prop === "itemSpacing" && node.primaryAxisAlignItems === "SPACE_BETWEEN") continue;
      if (prop === "counterAxisSpacing" && node.layoutWrap !== "WRAP") continue;
      const value = node[prop];
      if (value == null || onScale(value)) continue;
      issues.push({ prop, value: Math.round(value * 100) / 100, fix: nearest(value) });
    }
    return issues;
  }
  function check() {
    const findings = [];
    for (const node of walk(figma.currentPage.selection)) {
      if (!("layoutMode" in node) || node.layoutMode === "NONE" || node.type === "INSTANCE") continue;
      const issues = issuesOf(node);
      if (issues.length) findings.push({ id: node.id, name: layerPath(node), issues });
    }
    post("results", { findings, selected: figma.currentPage.selection.length, scale: SCALE });
  }
  route({
    check,
    async select(msg) {
      await selectNodes(msg.ids);
    },
    async fix(msg) {
      let fixed = 0;
      for (const id of msg.ids) {
        const node = await figma.getNodeByIdAsync(id);
        if (!node || !("layoutMode" in node) || node.type === "INSTANCE") continue;
        for (const issue of issuesOf(node)) {
          node[issue.prop] = issue.fix;
          fixed++;
        }
      }
      figma.commitUndo();
      figma.notify(`Fixed ${fixed} value${fixed === 1 ? "" : "s"}`);
      check();
    }
  });
  figma.on("selectionchange", check);
  check();
})();
