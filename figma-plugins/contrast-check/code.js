// Generated from src/code.ts by scripts/build-figma-plugins.ts. Do not edit by hand: run `npm run plugins:build`.
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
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
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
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

  // tokens/primitives.json
  var primitives_default = {
    $description: "Primitive color scales (OKLCH-built). Hidden from publishing; semantic tokens point here.",
    color: {
      neutral: {
        "50": {
          $type: "color",
          $value: "#fafafa"
        },
        "100": {
          $type: "color",
          $value: "#f2f2f2"
        },
        "200": {
          $type: "color",
          $value: "#e8e8e8"
        },
        "300": {
          $type: "color",
          $value: "#d4d4d4"
        },
        "400": {
          $type: "color",
          $value: "#a3a3a3"
        },
        "500": {
          $type: "color",
          $value: "#737373"
        },
        "600": {
          $type: "color",
          $value: "#525252"
        },
        "700": {
          $type: "color",
          $value: "#333333"
        },
        "800": {
          $type: "color",
          $value: "#222222"
        },
        "900": {
          $type: "color",
          $value: "#141414"
        },
        "950": {
          $type: "color",
          $value: "#0a0a0a"
        }
      },
      blue: {
        "50": {
          $type: "color",
          $value: "#f3f7ff"
        },
        "100": {
          $type: "color",
          $value: "#dfeaff"
        },
        "200": {
          $type: "color",
          $value: "#c2d6ff"
        },
        "300": {
          $type: "color",
          $value: "#9bbcff"
        },
        "400": {
          $type: "color",
          $value: "#6c9aff"
        },
        "500": {
          $type: "color",
          $value: "#3f78ff"
        },
        "600": {
          $type: "color",
          $value: "#1955ff"
        },
        "700": {
          $type: "color",
          $value: "#0d41da"
        },
        "800": {
          $type: "color",
          $value: "#0833af"
        },
        "900": {
          $type: "color",
          $value: "#052482"
        },
        "950": {
          $type: "color",
          $value: "#02165a"
        }
      },
      cyan: {
        "50": {
          $type: "color",
          $value: "#ecf9ff"
        },
        "100": {
          $type: "color",
          $value: "#d2effc"
        },
        "200": {
          $type: "color",
          $value: "#a6e0f7"
        },
        "300": {
          $type: "color",
          $value: "#65cbf1"
        },
        "400": {
          $type: "color",
          $value: "#00afdc"
        },
        "500": {
          $type: "color",
          $value: "#0091b7"
        },
        "600": {
          $type: "color",
          $value: "#00799a"
        },
        "700": {
          $type: "color",
          $value: "#00637e"
        },
        "800": {
          $type: "color",
          $value: "#004e64"
        },
        "900": {
          $type: "color",
          $value: "#00394a"
        },
        "950": {
          $type: "color",
          $value: "#002531"
        }
      },
      green: {
        "50": {
          $type: "color",
          $value: "#eefbf0"
        },
        "100": {
          $type: "color",
          $value: "#d7f2db"
        },
        "200": {
          $type: "color",
          $value: "#b1e5ba"
        },
        "300": {
          $type: "color",
          $value: "#7bd38f"
        },
        "400": {
          $type: "color",
          $value: "#3bba63"
        },
        "500": {
          $type: "color",
          $value: "#009e48"
        },
        "600": {
          $type: "color",
          $value: "#00843b"
        },
        "700": {
          $type: "color",
          $value: "#006c2f"
        },
        "800": {
          $type: "color",
          $value: "#005624"
        },
        "900": {
          $type: "color",
          $value: "#003f18"
        },
        "950": {
          $type: "color",
          $value: "#00290d"
        }
      },
      amber: {
        "50": {
          $type: "color",
          $value: "#fff5ec"
        },
        "100": {
          $type: "color",
          $value: "#fee4cf"
        },
        "200": {
          $type: "color",
          $value: "#fbcba3"
        },
        "300": {
          $type: "color",
          $value: "#f4aa65"
        },
        "400": {
          $type: "color",
          $value: "#e2840d"
        },
        "500": {
          $type: "color",
          $value: "#bd6c00"
        },
        "600": {
          $type: "color",
          $value: "#9f5a00"
        },
        "700": {
          $type: "color",
          $value: "#834900"
        },
        "800": {
          $type: "color",
          $value: "#683900"
        },
        "900": {
          $type: "color",
          $value: "#4d2900"
        },
        "950": {
          $type: "color",
          $value: "#331900"
        }
      },
      red: {
        "50": {
          $type: "color",
          $value: "#fff4f2"
        },
        "100": {
          $type: "color",
          $value: "#ffe2de"
        },
        "200": {
          $type: "color",
          $value: "#ffc6be"
        },
        "300": {
          $type: "color",
          $value: "#ff9e93"
        },
        "400": {
          $type: "color",
          $value: "#ff645a"
        },
        "500": {
          $type: "color",
          $value: "#ec2c2c"
        },
        "600": {
          $type: "color",
          $value: "#ce0015"
        },
        "700": {
          $type: "color",
          $value: "#aa0010"
        },
        "800": {
          $type: "color",
          $value: "#88000a"
        },
        "900": {
          $type: "color",
          $value: "#660005"
        },
        "950": {
          $type: "color",
          $value: "#450002"
        }
      },
      white: {
        $type: "color",
        $value: "#ffffff"
      }
    }
  };

  // src/lib/tools/color.ts
  function parseHex(input) {
    const m = input.trim().replace(/^#/, "").toLowerCase();
    if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(m)) return null;
    const full = m.length === 3 ? [...m].map((c) => c + c).join("") : m;
    return { r: parseInt(full.slice(0, 2), 16) / 255, g: parseInt(full.slice(2, 4), 16) / 255, b: parseInt(full.slice(4, 6), 16) / 255 };
  }
  function toHex({ r, g, b }) {
    const ch = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0");
    return `#${ch(r)}${ch(g)}${ch(b)}`.toUpperCase();
  }
  var linear = (v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  function luminance({ r, g, b }) {
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  }
  function contrast(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }
  function formatRatio(ratio) {
    return (Math.floor(ratio * 10) / 10).toFixed(1);
  }
  function toOklch({ r, g, b }) {
    const [lr, lg, lb] = [linear(r), linear(g), linear(b)];
    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { l: L, c: Math.hypot(A, B), h: Math.atan2(B, A) * 180 / Math.PI };
  }
  var LITE_COLORS = Object.entries(primitives_default.color).flatMap(
    ([family, steps]) => typeof steps === "object" && steps && !("$value" in steps) ? Object.entries(steps).map(([step, t]) => {
      const rgb = parseHex(t.$value);
      return { name: `${family}-${step}`, hex: toHex(rgb), rgb };
    }) : []
  );
  function nearestPassing(color, background, min) {
    var _a;
    const o = toOklch(color);
    const dist = (c) => {
      const p = toOklch(c);
      const [a1, b1] = [o.c * Math.cos(o.h * Math.PI / 180), o.c * Math.sin(o.h * Math.PI / 180)];
      const [a2, b2] = [p.c * Math.cos(p.h * Math.PI / 180), p.c * Math.sin(p.h * Math.PI / 180)];
      return Math.hypot(o.l - p.l, a1 - a2, b1 - b2);
    };
    return (_a = LITE_COLORS.filter((c) => contrast(c.rgb, background) >= min).sort((x, y) => dist(x.rgb) - dist(y.rgb))[0]) != null ? _a : null;
  }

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
  function solidOf(paints) {
    if (!paints || paints === figma.mixed) return null;
    for (let i = paints.length - 1; i >= 0; i--) {
      const p = paints[i];
      if (p.visible === false) continue;
      if (p.type === "SOLID") return p;
      return null;
    }
    return null;
  }

  // figma-plugins/contrast-check/src/contrast.ts
  var isLarge = (size, weight) => size >= 24 || size >= 18.66 && weight >= 700;
  var over = (top, alpha, bottom) => ({
    r: top.r * alpha + bottom.r * (1 - alpha),
    g: top.g * alpha + bottom.g * (1 - alpha),
    b: top.b * alpha + bottom.b * (1 - alpha)
  });
  function checkText(text, alpha, background, size, weight) {
    const ratio = contrast(over(text, alpha, background), background);
    const large = isLarge(size, weight);
    const min = large ? 3 : 4.5;
    const pass = Number(formatRatio(ratio)) >= min;
    return { ratio, large, min, pass, label: pass ? ratio >= (large ? 4.5 : 7) ? "AAA" : "AA" : "Fails" };
  }

  // figma-plugins/contrast-check/src/code.ts
  openWindow();
  var WHITE = { r: 1, g: 1, b: 1 };
  var WEIGHT = { thin: 100, extralight: 200, light: 300, regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };
  var weightOf = (style) => {
    var _a;
    return (_a = WEIGHT[style.toLowerCase().replace(/[\s-]|italic/g, "")]) != null ? _a : 400;
  };
  function backgroundOf(node) {
    var _a;
    let n = node.parent;
    while (n && n.type !== "PAGE" && n.type !== "DOCUMENT") {
      if ("fills" in n && n.fills !== figma.mixed && n.fills) {
        const fills = n.fills;
        const top = [...fills].reverse().find((p) => p.visible !== false);
        if (top && top.type !== "SOLID") return { color: WHITE, image: true };
        if (top && top.type === "SOLID" && ((_a = top.opacity) != null ? _a : 1) >= 0.99) return { color: top.color, image: false };
      }
      n = n.parent;
    }
    const page = n && n.type === "PAGE" ? solidOf(n.backgrounds) : null;
    return { color: page ? page.color : WHITE, image: false };
  }
  function check() {
    var _a;
    const selection = figma.currentPage.selection;
    const results = [];
    let images = 0;
    for (const node of walk(selection)) {
      if (node.type !== "TEXT" || !node.visible || !node.characters.trim()) continue;
      const bg = backgroundOf(node);
      if (bg.image) {
        images++;
        continue;
      }
      let worst = null;
      for (const seg of node.getStyledTextSegments(["fontSize", "fontName", "fills"])) {
        const paint = solidOf(seg.fills);
        if (!paint) continue;
        const alpha = ((_a = paint.opacity) != null ? _a : 1) * node.opacity;
        const result = checkText(paint.color, alpha, bg.color, seg.fontSize, weightOf(seg.fontName.style));
        if (!worst || result.ratio / result.min < worst.ratio / worst.min) worst = __spreadProps(__spreadValues({}, result), { size: seg.fontSize, color: paint.color });
      }
      if (!worst) continue;
      const fix = worst.pass ? null : nearestPassing(worst.color, bg.color, worst.min);
      results.push({
        id: node.id,
        name: layerPath(node),
        detail: `${formatRatio(worst.ratio)}:1 · ${hex(worst.color)} on ${hex(bg.color)} · needs ${worst.min}:1${fix ? ` · try ${fix.name}` : ""}`,
        ratio: worst.ratio,
        pass: worst.pass,
        label: worst.label
      });
    }
    results.sort((a, b) => Number(a.pass) - Number(b.pass) || a.ratio - b.ratio);
    post("results", { results, images, selected: selection.length });
  }
  route({
    check,
    async select(msg) {
      await selectNodes(msg.ids);
    }
  });
  figma.on("selectionchange", check);
  check();
})();
