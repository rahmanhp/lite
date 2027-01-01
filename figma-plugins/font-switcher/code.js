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

  // figma-plugins/font-switcher/src/work.ts
  var MAX_LISTED = 200;
  var SLICE = 80;
  var job = { running: false, stop: false };
  var Stopped = class extends Error {
  };
  var rest = () => new Promise((resolve) => setTimeout(resolve, 0));
  async function progress(title, done = 0, of = 0) {
    post("progress", { title, done, of });
    await rest();
  }
  async function each(items, title, work) {
    await progress(title, 0, items.length);
    let last = Date.now();
    for (let i = 0; i < items.length; i++) {
      if (job.stop) return false;
      await work(items[i]);
      if (Date.now() - last > SLICE) {
        await progress(title, i + 1, items.length);
        last = Date.now();
      }
    }
    return !job.stop;
  }
  var inInstance = (node) => node.id.startsWith("I");
  async function textNode(id) {
    const node = await figma.getNodeByIdAsync(id);
    return node && node.type === "TEXT" && !node.removed ? node : null;
  }
  async function findTexts(scope, pageIds) {
    const frames2 = [];
    const texts = [];
    const seen = /* @__PURE__ */ new Set();
    const inside = (node, frame) => {
      const all = node.type === "TEXT" ? [node] : "findAllWithCriteria" in node ? node.findAllWithCriteria({ types: ["TEXT"] }) : [];
      for (const t of all)
        if (scope !== "selection") texts.push({ node: t, frame });
        else if (!seen.has(t.id)) {
          seen.add(t.id);
          texts.push({ node: t, frame });
        }
    };
    const visit = (children, page) => {
      let loose = -1;
      for (let i = children.length - 1; i >= 0; i--) {
        const child = children[i];
        if (child.type === "SECTION") visit(child.children, page);
        else if (child.type === "TEXT") {
          if (loose < 0) loose = frames2.push({ name: "", page: page.name, pageId: page.id }) - 1;
          inside(child, loose);
        } else if ("children" in child) inside(child, frames2.push({ name: child.name, page: page.name, pageId: page.id }) - 1);
      }
    };
    if (scope === "selection") {
      const page = figma.currentPage;
      const known = /* @__PURE__ */ new Map();
      for (const node of figma.currentPage.selection) {
        if (node.type === "SECTION") {
          visit(node.children, page);
          continue;
        }
        let top = node;
        while (top.parent && top.parent.type !== "PAGE" && top.parent.type !== "SECTION") top = top.parent;
        const loose = top.type === "TEXT";
        const key = loose ? "" : top.id;
        if (!known.has(key)) known.set(key, frames2.push({ name: loose ? "" : top.name, page: page.name, pageId: page.id }) - 1);
        inside(node, known.get(key));
      }
      return { frames: frames2, texts };
    }
    const pages = scope === "page" ? [figma.currentPage] : figma.root.children.filter((p) => pageIds.includes(p.id));
    for (const [i, page] of pages.entries()) {
      if (job.stop) break;
      await progress(pages.length > 1 ? `Opening page ${i + 1} of ${pages.length}…` : "Finding text…");
      await page.loadAsync();
      visit(page.children, page);
    }
    return { frames: frames2, texts };
  }
  var loaded = /* @__PURE__ */ new Map();
  var fontKey = (f) => `${f.family}
${f.style}`;
  function load(font) {
    const key = fontKey(font);
    let result = loaded.get(key);
    if (!result) {
      result = figma.loadFontAsync({ family: font.family, style: font.style }).then(
        () => null,
        () => `${font.family} ${font.style}`
      );
      loaded.set(key, result);
    }
    return result;
  }
  var forgetFonts = () => loaded.clear();
  async function saveVersion() {
    await progress("Saving a version first…");
    try {
      await figma.saveVersionHistoryAsync("Before Lite Font Switcher", "Saved by the plugin before it changed any text");
      return true;
    } catch (e) {
      return false;
    }
  }
  var listed = (node, why) => ({ id: node.id, text: node.characters.slice(0, 60).trim() || node.name, why });
  var messageOf = (e) => (e instanceof Error ? e.message : String(e)).slice(0, 160);

  // figma-plugins/font-switcher/src/samples.ts
  var SIZE = 24;
  var shapesOf = (node, scale = 1) => ({
    width: node.width * scale,
    height: node.height * scale,
    scale,
    paths: node.fillGeometry.map((g) => ({ d: g.data, evenodd: g.windingRule === "EVENODD" })).filter((p) => p.d)
  });
  function asDrawn(node) {
    const { fontSize, characters, height } = node;
    if (fontSize === figma.mixed || characters.length > 28 || /\n/.test(characters) || height > fontSize * 2 || node.fontName === figma.mixed) return null;
    const shape = shapesOf(node, SIZE / fontSize);
    return shape.paths.length ? shape : null;
  }
  async function draw(text, font) {
    if (await load(font)) return null;
    let node;
    try {
      node = figma.createText();
      node.fontName = font;
      node.fontSize = SIZE;
      node.characters = text;
      const shape = shapesOf(node);
      return shape.paths.length ? shape : null;
    } catch (e) {
      return null;
    } finally {
      node == null ? void 0 : node.remove();
    }
  }
  async function drawFonts(fonts, current, send) {
    await Promise.all(
      fonts.map(async ({ family, style }) => {
        const shape = style ? await draw("Aa", { family, style }) : null;
        if (current()) send(family, shape);
      })
    );
  }
  async function drawPair({ text, from, to }) {
    return { from: await draw(text, from), to: to && await draw(text, to) };
  }

  // figma-plugins/font-switcher/src/redraw.ts
  var NEUTRAL = [
    { family: "Inter", style: "Regular" },
    { family: "Roboto", style: "Regular" },
    { family: "Roboto Mono", style: "Regular" },
    { family: "Lora", style: "Regular" }
  ];
  var FIELDS = ["fontName", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "textCase", "textDecoration", "textStyleId", "boundVariables"];
  var numbers = (node) => {
    var _a;
    return ((_a = node.fillGeometry.map((g) => g.data).join(" ").match(/-?\d*\.?\d+(?:e-?\d+)?/gi)) != null ? _a : []).map(Number);
  };
  var same = (a, b) => a.length === b.length && a.every((value, i) => Math.abs(value - b[i]) < 0.02);
  function look(node) {
    const plain = (v) => v && typeof v === "object" ? Array.isArray(v) ? v.map(plain) : Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1).map(([k, x]) => [k, plain(x)]) : v;
    return JSON.stringify(node.getStyledTextSegments([...FIELDS]).map((s) => [s.start, s.end, FIELDS.map((f) => plain(s[f]))]));
  }
  async function expected(node, fonts) {
    const neutral = NEUTRAL.find((n) => !fonts.some((f) => f.family === n.family));
    if (!neutral || await load(neutral)) return null;
    const copy = node.clone();
    try {
      const parts = copy.getStyledTextSegments(["fontName"]);
      await copy.setTextStyleIdAsync("");
      copy.setBoundVariable("fontFamily", null);
      copy.setRangeFontName(0, copy.characters.length, neutral);
      numbers(copy);
      for (const p of parts) copy.setRangeFontName(p.start, p.end, p.fontName);
      return numbers(copy);
    } finally {
      copy.remove();
    }
  }
  function retype(node) {
    const end = node.characters.length;
    node.insertCharacters(end, " ", "BEFORE");
    try {
      numbers(node);
    } finally {
      node.deleteCharacters(end, end + 1);
    }
  }
  function hasOwnText(node) {
    for (let p = node.parent; p && p.type !== "PAGE"; p = p.parent)
      if (p.type === "INSTANCE" && p.overrides.some((o) => o.id === node.id && o.overriddenFields.includes("characters"))) return true;
    return false;
  }
  async function check(node, fonts) {
    const missing = (await Promise.all(fonts.map(load))).filter((f) => f !== null);
    if (missing.length) return { missing };
    let target = null;
    try {
      target = await expected(node, fonts);
    } catch (e) {
      target = null;
    }
    if (!(target == null ? void 0 : target.length)) return "unsure";
    return same(numbers(node), target) ? "right" : "stale";
  }
  var fontsOf = (node) => node.getRangeAllFontNames(0, node.characters.length);
  var stale = [];
  async function findStale(scope, pageIds) {
    const { texts } = await findTexts(scope, pageIds);
    const fonts = /* @__PURE__ */ new Map();
    const result = { checked: 0, fonts: [], sample: null, unsure: 0, missing: { texts: 0, fonts: [] } };
    const missing = /* @__PURE__ */ new Set();
    const list2 = [];
    const done = await each(texts, "Checking how text is drawn…", async ({ node }) => {
      var _a;
      if (node.removed || !node.characters.length) return;
      result.checked++;
      const used = fontsOf(node);
      const state = await check(node, used);
      if (state === "right") return;
      if (state === "unsure") return void result.unsure++;
      if (state !== "stale") {
        result.missing.texts++;
        for (const f of state.missing) missing.add(f);
        return;
      }
      const names = [...new Set(used.map((f) => f.family))];
      if (!result.sample) {
        const now = asDrawn(node);
        if (now) result.sample = { text: node.characters, font: used[0], now };
      }
      const follows = inInstance(node) && !hasOwnText(node);
      list2.push({ id: node.id, families: names, follows });
      for (const name of names) {
        const count = (_a = fonts.get(name)) != null ? _a : { style: used.find((f) => f.family === name).style, texts: 0, instances: 0 };
        count[follows ? "instances" : "texts"]++;
        fonts.set(name, count);
      }
    });
    if (!done) throw new Stopped();
    stale = list2;
    result.fonts = [...fonts].map(([family, n]) => __spreadValues({ family }, n)).sort((a, b) => b.texts + b.instances - a.texts - a.instances);
    result.missing.fonts = [...missing].sort();
    return result;
  }
  async function redraw(families2, instances) {
    const result = {
      mode: "redraw",
      changed: 0,
      textStyles: 0,
      variables: 0,
      followed: 0,
      instances: 0,
      left: 0,
      failed: 0,
      list: [],
      stopped: false,
      broken: false,
      saved: false
    };
    const note = (node, why) => {
      if (result.list.length < MAX_LISTED) result.list.push(listed(node, why));
    };
    const mine = stale.filter((s) => s.families.some((f) => families2.includes(f)));
    const order = [...mine.filter((s) => !s.id.startsWith("I")), ...mine.filter((s) => s.id.startsWith("I"))];
    result.saved = await saveVersion();
    await each(order, "Redrawing text…", async ({ id, follows }) => {
      const node = await textNode(id);
      if (!node || !node.characters.length) return;
      try {
        const fonts = fontsOf(node);
        const state = await check(node, fonts);
        if (state === "right") return void result.followed++;
        if (typeof state === "object") {
          result.failed++;
          return note(node, `Not on this computer: ${state.missing.join(", ")}`);
        }
        if (follows && !instances) {
          result.instances++;
          return note(node, "Inside an instance: its component is not redrawn yet");
        }
        const [text, style, before] = [node.characters, look(node), numbers(node)];
        retype(node);
        if (node.characters !== text || look(node) !== style) {
          result.failed++;
          result.broken = true;
          job.stop = true;
          return note(node, "Its style changed, so the plugin stopped here");
        }
        if (await check(node, fonts) === "right" || !same(numbers(node), before)) result.changed++;
        else {
          result.failed++;
          note(node, "Still shows the same letters");
        }
      } catch (e) {
        result.failed++;
        note(node, messageOf(e));
      }
    });
    result.stopped = job.stop && !result.broken;
    figma.commitUndo();
    return result;
  }

  // figma-plugins/font-switcher/src/types.ts
  var DIRECT = 1;
  var STYLE = 2;
  var VARIABLE = 4;
  var LIBRARY = 8;
  var included = (i) => i.unlink ? DIRECT | STYLE | VARIABLE | LIBRARY : DIRECT | (i.styles ? STYLE : 0) | (i.variables ? VARIABLE : 0) | (i.library ? LIBRARY : 0);

  // figma-plugins/font-switcher/src/switch.ts
  function pieces(node) {
    var _a, _b, _c;
    if (!node.characters.length) {
      if (node.fontName === figma.mixed) return [];
      const styleId = node.textStyleId === figma.mixed ? "" : node.textStyleId;
      return [{ start: 0, end: 0, font: node.fontName, styleId, variable: (_c = (_b = (_a = node.boundVariables) == null ? void 0 : _a.fontFamily) == null ? void 0 : _b[0]) == null ? void 0 : _c.id, text: "" }];
    }
    return node.getStyledTextSegments(["fontName", "textStyleId", "boundVariables"]).map((s) => {
      var _a2, _b2;
      return { start: s.start, end: s.end, font: s.fontName, styleId: s.textStyleId, variable: (_b2 = (_a2 = s.boundVariables) == null ? void 0 : _a2.fontFamily) == null ? void 0 : _b2.id, text: s.characters };
    });
  }
  var Sources = class {
    constructor() {
      this.styles = /* @__PURE__ */ new Map();
      this.variables = /* @__PURE__ */ new Map();
      this.holders = /* @__PURE__ */ new Map();
    }
    style(id) {
      let found2 = this.styles.get(id);
      if (!found2)
        this.styles.set(id, found2 = figma.getStyleByIdAsync(id).then((s) => s && s.type === "TEXT" ? s : null, () => null));
      return found2;
    }
    variable(id) {
      let found2 = this.variables.get(id);
      if (!found2) this.variables.set(id, found2 = figma.variables.getVariableByIdAsync(id).catch(() => null));
      return found2;
    }
    /** The local variables that hold the family's name, following variables that point to others. */
    holding(id, family) {
      const key = `${id}
${family}`;
      let found2 = this.holders.get(key);
      if (!found2) this.holders.set(key, found2 = this.trace(id, family, /* @__PURE__ */ new Set()));
      return found2;
    }
    async trace(id, family, seen) {
      if (seen.has(id)) return [];
      seen.add(id);
      const variable = await this.variable(id);
      if (!variable) return [];
      const ids = [];
      for (const value of Object.values(variable.valuesByMode)) {
        if (value === family && !variable.remote) ids.push(variable.id);
        else if (value && typeof value === "object" && "type" in value && value.type === "VARIABLE_ALIAS") ids.push(...await this.trace(value.id, family, seen));
      }
      return [...new Set(ids)];
    }
    /** What decides the font of this piece, and the variables behind it. */
    async source(piece) {
      var _a, _b;
      const { family } = piece.font;
      const style = piece.styleId ? await this.style(piece.styleId) : null;
      if (piece.styleId && (!style || style.fontName.family === family)) {
        if (!style || style.remote) return { kind: LIBRARY, variables: [] };
        const bound = (_b = (_a = style.boundVariables) == null ? void 0 : _a.fontFamily) == null ? void 0 : _b.id;
        if (!bound) return { kind: STYLE, variables: [] };
        const variables2 = await this.holding(bound, family);
        return { kind: variables2.length ? VARIABLE : LIBRARY, variables: variables2 };
      }
      if (!piece.variable) return { kind: DIRECT, variables: [] };
      const variables = await this.holding(piece.variable, family);
      return { kind: variables.length ? VARIABLE : LIBRARY, variables };
    }
  };
  var found = /* @__PURE__ */ new Map();
  var families = [];
  var MAX_TEXT = 200;
  var PART = 4e3;
  var frames = [];
  var list = [];
  var scan = 0;
  async function sendTexts(send) {
    const mine = scan;
    for (let i = 0; i === 0 || i < list.length; i += PART) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (mine !== scan) return;
      send({ scan: mine, frames: i ? [] : frames, texts: list.slice(i, i + PART), done: i + PART >= list.length });
    }
  }
  async function findFonts(scope, pageIds) {
    var _a, _b, _c;
    const sources = new Sources();
    const entries = /* @__PURE__ */ new Map();
    const entry = (family) => {
      let e = entries.get(family);
      if (!e) entries.set(family, e = { family, texts: {}, instances: 0, ids: [], styles: /* @__PURE__ */ new Map(), textStyles: /* @__PURE__ */ new Set(), variables: /* @__PURE__ */ new Set() });
      return e;
    };
    await progress("Reading the fonts of this computer…");
    const fonts = /* @__PURE__ */ new Map();
    for (const { fontName } of await figma.listAvailableFontsAsync()) {
      const styles = fonts.get(fontName.family);
      if (styles) styles.push(fontName.style);
      else fonts.set(fontName.family, [fontName.style]);
    }
    const { texts, frames: places } = await findTexts(scope, pageIds);
    const items = [];
    const done = await each(texts, "Reading text…", async ({ node, frame }) => {
      var _a2, _b2;
      if (node.removed) return;
      const kinds = /* @__PURE__ */ new Map();
      const item = { id: node.id, frame, text: "", inside: inInstance(node), uses: [] };
      for (const piece of pieces(node)) {
        const { family, style } = piece.font;
        const { kind, variables } = await sources.source(piece);
        if (item.text.length < MAX_TEXT) item.text = (item.text + piece.text.slice(0, MAX_TEXT)).slice(0, MAX_TEXT);
        if (!item.uses.some((u) => u.family === family && u.style === style && u.kind === kind)) item.uses.push({ family, style, kind });
        let k = kinds.get(family);
        if (!k) kinds.set(family, k = { bits: 0, styles: /* @__PURE__ */ new Set() });
        k.bits |= kind;
        k.styles.add(style);
        const e = entry(family);
        if (kind === STYLE) e.textStyles.add(piece.styleId);
        for (const id of variables) e.variables.add(id);
      }
      item.text = item.text.replace(/\s+/g, " ").trim();
      items.push(item);
      for (const [family, { bits, styles }] of kinds) {
        const e = entry(family);
        e.ids.push(node.id);
        if (inInstance(node)) e.instances++;
        else e.texts[bits] = ((_a2 = e.texts[bits]) != null ? _a2 : 0) + 1;
        for (const s of styles) e.styles.set(s, ((_b2 = e.styles.get(s)) != null ? _b2 : 0) + 1);
      }
    });
    if (!done) throw new Stopped();
    const whole = scope === "pages" && figma.root.children.every((p) => p.isPageDivider || pageIds.includes(p.id));
    for (const style of await figma.getLocalTextStylesAsync()) {
      const { family } = style.fontName;
      const bound = (_b = (_a = style.boundVariables) == null ? void 0 : _a.fontFamily) == null ? void 0 : _b.id;
      const variables = bound ? await sources.holding(bound, family) : [];
      if (!whole && !((_c = entries.get(family)) == null ? void 0 : _c.textStyles.has(style.id)) && !variables.some((id) => {
        var _a2;
        return (_a2 = entries.get(family)) == null ? void 0 : _a2.variables.has(id);
      })) continue;
      const e = entry(family);
      if (!bound) e.textStyles.add(style.id);
      for (const id of variables) e.variables.add(id);
      if (!e.styles.has(style.fontName.style)) e.styles.set(style.fontName.style, 0);
    }
    found = entries;
    [list, frames] = [items, places];
    scan++;
    families = [...fonts].map(([family, styles]) => ({ family, styles })).sort((a, b) => a.family.localeCompare(b.family));
    const used = [...entries.values()].sort((a, b) => Number(fonts.has(a.family)) - Number(fonts.has(b.family)) || b.ids.length - a.ids.length || a.family.localeCompare(b.family)).map((e) => ({
      family: e.family,
      available: fonts.has(e.family),
      texts: e.texts,
      instances: e.instances,
      styles: [...e.styles].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      textStyles: e.textStyles.size,
      variables: [...e.variables]
    }));
    return { used, families, checked: texts.length, scan };
  }
  async function withFonts(change) {
    var _a;
    for (let tries = 0; ; tries++) {
      try {
        return change();
      } catch (e) {
        const name = (_a = messageOf(e).match(/unloaded font "(.+?)"/)) == null ? void 0 : _a[1];
        const family = name && families.find((f) => name.startsWith(`${f.family} `) && f.styles.includes(name.slice(f.family.length + 1)));
        if (!name || !family || tries === 8) throw e;
        if (await load({ family: family.family, style: name.slice(family.family.length + 1) })) throw e;
      }
    }
  }
  async function switchFont(from, to, styles, include, only) {
    var _a, _b;
    const old = new Set(from.filter((family) => family !== to));
    const entries = [...old].map((family) => found.get(family));
    const target = families.find((f) => f.family === to);
    if (!entries.length || entries.includes(void 0) || !target) throw new Error("This font is no longer in the list. Go back and check again.");
    const ids = [...new Set(entries.flatMap((e) => e.ids))];
    const textStyles = entries.flatMap((e) => [...e.textStyles]);
    const variables = new Set(entries.flatMap((e) => [...e.variables]));
    const wanted = (style) => ({ family: to, style: styles[style] });
    for (const style of only ? Object.keys(styles) : entries.flatMap((e) => [...e.styles.keys()])) if (!target.styles.includes(styles[style])) throw new Error(`Pick a ${to} style for ${style}.`);
    await progress(`Loading ${to}…`);
    const needed = include.variables && variables.size ? target.styles : [...new Set(Object.values(styles))].filter((s) => target.styles.includes(s));
    const missing = (await Promise.all(needed.map((style) => load({ family: to, style })))).filter(Boolean);
    if (missing.length) throw new Error(`Figma can’t load ${missing[0]}. Nothing was changed.`);
    await Promise.all(entries.flatMap((e) => [...e.styles.keys()].map((style) => load({ family: e.family, style }))));
    const bits = included(include);
    const wants = (font) => old.has(font.family) && (!only || font.style in styles);
    const result = {
      mode: "switch",
      changed: 0,
      textStyles: 0,
      variables: 0,
      followed: 0,
      instances: 0,
      left: 0,
      failed: 0,
      list: [],
      stopped: false,
      broken: false,
      saved: false
    };
    const errors = /* @__PURE__ */ new Map();
    const plan = [];
    const inside = [];
    const before = new Sources();
    const ready = await each(only != null ? only : ids, "Reading text…", async (id) => {
      const node = await textNode(id);
      if (!node) return;
      if (inInstance(node)) return void inside.push(id);
      const mine = [];
      for (const p of pieces(node))
        if (wants(p.font)) mine.push({ start: p.start, end: p.end, style: p.font.style, kind: (await before.source(p)).kind, styled: !!p.styleId });
      plan.push({ id, pieces: mine });
    });
    if (!ready) throw new Stopped();
    const boundStyles = [];
    for (const style of await figma.getLocalTextStylesAsync()) {
      const bound = (_b = (_a = style.boundVariables) == null ? void 0 : _a.fontFamily) == null ? void 0 : _b.id;
      if (bound && old.has(style.fontName.family) && (await before.holding(bound, style.fontName.family)).some((id) => variables.has(id)))
        boundStyles.push({ style, name: style.fontName.style });
    }
    result.saved = await saveVersion();
    if (include.variables) {
      await progress("Switching variables…");
      for (const id of variables) {
        if (job.stop) break;
        const variable = await figma.variables.getVariableByIdAsync(id);
        if (!variable) continue;
        for (const [mode, value] of Object.entries(variable.valuesByMode)) if (typeof value === "string" && old.has(value)) await withFonts(() => variable.setValueForMode(mode, to));
        result.variables++;
      }
      for (const { style, name } of boundStyles)
        if (!job.stop && styles[name] && style.fontName.family === to && style.fontName.style !== styles[name]) await withFonts(() => void (style.fontName = wanted(name)));
    }
    if (include.styles) {
      await progress("Switching text styles…");
      for (const id of textStyles) {
        if (job.stop) break;
        const style = await figma.getStyleByIdAsync(id);
        if (!style || style.type !== "TEXT" || !old.has(style.fontName.family) || !styles[style.fontName.style]) continue;
        await withFonts(() => void (style.fontName = wanted(style.fontName.style)));
        result.textStyles++;
      }
    }
    const set = async (node, start, end, style) => {
      if (!styles[style]) throw new Error(`${style} was added after the check`);
      await withFonts(() => {
        if (start === end) node.fontName = wanted(style);
        else node.setRangeFontName(start, end, wanted(style));
      });
    };
    await each(plan, "Switching text…", async ({ id, pieces: mine }) => {
      const node = await textNode(id);
      if (!node) return;
      try {
        for (const p of mine) {
          if (!(p.kind & bits) || p.kind === STYLE && !include.unlink) continue;
          if (p.kind === VARIABLE && !include.unlink) {
            const now = p.styled ? null : p.start === p.end ? node.fontName : node.getRangeFontName(p.start, p.end);
            if (now && now !== figma.mixed && now.family === to && now.style !== styles[p.style]) await set(node, p.start, p.end, p.style);
          } else await set(node, p.start, p.end, p.style);
        }
      } catch (e) {
        errors.set(id, messageOf(e));
      }
    });
    const after = new Sources();
    if (include.instances)
      await each(inside, "Switching text in instances…", async (id) => {
        const node = await textNode(id);
        if (!node) return;
        try {
          for (const p of pieces(node)) {
            if (!wants(p.font)) continue;
            const { kind } = await after.source(p);
            if (kind & bits || !only && kind === LIBRARY) await set(node, p.start, p.end, p.font.style);
          }
        } catch (e) {
          errors.set(id, messageOf(e));
        }
      });
    result.stopped = job.stop;
    job.stop = false;
    const last = new Sources();
    await each([...plan.map((p) => p.id), ...inside], "Checking the result…", async (id) => {
      const node = await textNode(id);
      if (!node) return;
      const rest2 = pieces(node).filter((p) => wants(p.font));
      if (!rest2.length) return void result.changed++;
      let waiting = 0;
      for (const p of rest2) waiting |= (await last.source(p)).kind;
      const error = errors.get(id);
      let why = error != null ? error : `Still uses ${rest2[0].font.family}`;
      if (!error && inInstance(node) && !include.instances) {
        result.instances++;
        why = "Inside an instance, so it was left alone";
      } else if (!error && !(waiting & bits)) {
        result.left++;
        why = waiting & LIBRARY ? "Uses a library style or variable" : "Uses a text style or variable you left alone";
      } else if (result.stopped && !error) return;
      else result.failed++;
      if (result.list.length < MAX_LISTED) result.list.push(listed(node, why));
    });
    figma.commitUndo();
    return result;
  }

  // figma-plugins/font-switcher/src/code.ts
  openWindow();
  figma.skipInvisibleInstanceChildren = true;
  function sendPages() {
    const pages = figma.root.children.filter((p) => !p.isPageDivider).map((p) => ({ id: p.id, name: p.name, current: p === figma.currentPage }));
    post("pages", { pages });
  }
  function sendSelection() {
    const { selection } = figma.currentPage;
    const text = selection.find((n) => n.type === "TEXT");
    let font = "";
    if (text) {
      const name = text.fontName === figma.mixed ? text.getRangeFontName(0, 1) : text.fontName;
      if (name !== figma.mixed) font = name.family;
    }
    post("selection", { count: selection.length, font });
  }
  var lastScan = 0;
  async function run(work) {
    if (job.running) return;
    job.running = true;
    job.stop = false;
    try {
      await work();
    } catch (e) {
      if (e instanceof Stopped) post("stopped");
      else throw e;
    } finally {
      job.running = false;
    }
  }
  route({
    ready() {
      sendPages();
      sendSelection();
    },
    stop() {
      job.stop = true;
    },
    check: (msg) => run(async () => {
      forgetFonts();
      const [scope, pages] = [msg.scope, msg.pages];
      if (msg.mode === "switch") {
        const fonts = await findFonts(scope, pages);
        lastScan = fonts.scan;
        post("fonts", fonts);
        void sendTexts((data) => post("texts", data)).then(
          () => drawFonts(fonts.used.map((f) => ({ family: f.family, style: f.available ? f.styles[0].name : null })), () => lastScan === fonts.scan, (family, shape) => post("sample", { scan: fonts.scan, family, shape }))
        );
      } else {
        const found2 = await findStale(scope, pages);
        post("stale", { found: found2, after: found2.sample && await draw(found2.sample.text, found2.sample.font) });
        lastScan = 0;
        void drawFonts(found2.fonts, () => lastScan === 0, (family, shape) => post("sample", { scan: 0, family, shape }));
      }
    }),
    switch: (msg) => run(async () => post("result", { result: await switchFont(msg.from, msg.to, msg.styles, msg.include, msg.only) })),
    redraw: (msg) => run(async () => post("result", { result: await redraw(msg.families, msg.instances) })),
    async preview(msg) {
      post("preview", __spreadValues({ ask: msg.ask }, await drawPair(msg.sample)));
    },
    async show(msg) {
      if (!await selectNodes([msg.id])) figma.notify("This layer is no longer in the file");
    }
  });
  figma.on("selectionchange", sendSelection);
  figma.on("currentpagechange", () => {
    sendPages();
    sendSelection();
  });
})();
