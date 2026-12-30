import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildPlugin, PLUGINS } from "../../scripts/build-figma-plugins";
import { generate, random } from "../content-filler-id/src/content";
import { checkText, isLarge } from "../contrast-check/src/contrast";
import { collect, collectNode } from "../file-cleanup/src/usage";
import { applyRule } from "../layer-renamer/src/rename";
import { nearest, onScale, SCALE } from "../spacing-checker/src/spacing";
import { existingStates, variantName } from "../state-generator/src/states";
import { designTheme } from "../theme-designer/src/theme";
import { hexAlpha } from "../shared/main";
import { duplicateName, exportCollection, tokenType, unitOf, type ExportCollection } from "../token-export/src/format";

const dir = path.join(__dirname, "..");
const read = (file: string) => fs.readFileSync(path.join(dir, file), "utf8");

describe("Lite Figma plugins", () => {
  it("builds all nine", () => {
    expect(PLUGINS).toEqual([
      "content-filler-id",
      "contrast-check",
      "detach-audit",
      "file-cleanup",
      "layer-renamer",
      "spacing-checker",
      "state-generator",
      "theme-designer",
      "token-export",
    ]);
  });

  it.each(PLUGINS)("%s: code.js and ui.html are up to date (run npm run plugins:build)", (plugin) => {
    const { code, ui } = buildPlugin(plugin);
    expect(read(`${plugin}/code.js`)).toBe(code);
    expect(read(`${plugin}/ui.html`)).toBe(ui);
  });

  it.each(PLUGINS)("%s: manifest has a Lite name and no network access", (plugin) => {
    const manifest = JSON.parse(read(`${plugin}/manifest.json`));
    expect(manifest.name).toMatch(/^Lite /);
    expect(manifest.main).toBe("code.js");
    expect(manifest.ui).toBe("ui.html");
    expect(manifest.networkAccess.allowedDomains).toEqual(["none"]);
  });

  it("opens every window at 360 × 640", () => {
    expect(read("shared/main.ts")).toContain("width: 360, height: 640");
  });
});

describe("Theme Designer", () => {
  it("designs Light and Dark from a brand color", () => {
    const theme = designTheme("#1955ff")!;
    expect(theme.brand).toBe("#1955FF");
    expect(theme.light.colors.primary).toBe("#1955FF");
    expect(Object.keys(theme.dark.colors)).toEqual(Object.keys(theme.light.colors));
  });
  it("returns null for an invalid color", () => {
    expect(designTheme("nope")).toBeNull();
  });
});

describe("Token Export", () => {
  const collection: ExportCollection = {
    name: "Color",
    modes: [
      { id: "1", name: "Light" },
      { id: "2", name: "Dark" },
    ],
    variables: [
      { name: "color/bg", type: "color", values: { 1: { kind: "color", hex: "#FFFFFF" }, 2: { kind: "color", hex: "#0A0A0A" } } },
      { name: "color/fg", type: "color", values: { 1: { kind: "color", hex: "#0A0A0A" }, 2: { kind: "color", hex: "#0A0A0A" } } },
      { name: "color/ring", type: "color", values: { 1: { kind: "alias", name: "color/fg" }, 2: { kind: "alias", name: "color/fg" } } },
    ],
  };
  it("writes CSS with Dark as a media query listing only what changes", () => {
    expect(exportCollection(collection, "css")).toBe(
      ":root {\n  --color-bg: #ffffff;\n  --color-fg: #0a0a0a;\n  --color-ring: var(--color-fg);\n}\n\n" +
        "@media (prefers-color-scheme: dark) {\n  :root {\n    --color-bg: #0a0a0a;\n  }\n}\n",
    );
  });
  it("writes Lite JSON with modes", () => {
    const json = JSON.parse(exportCollection(collection, "json"));
    expect(json.color.bg).toEqual({ $type: "color", $value: "#ffffff", $extensions: { "liteds.modes": { light: "#ffffff", dark: "#0a0a0a" } } });
    expect(json.color.ring.$value).toBe("{color.fg}");
  });
  it("keeps the opacity of a see-through color", () => {
    expect(hexAlpha({ r: 0, g: 0, b: 0, a: 0.4 })).toBe("#00000066");
    expect(hexAlpha({ r: 1, g: 1, b: 1, a: 1 })).toBe("#FFFFFF");
  });
  it("gives the Lite variables the types and units of the Lite tokens", () => {
    expect(tokenType("motion/slower", "FLOAT", [])).toBe("duration");
    expect(tokenType("space/4", "FLOAT", ["WIDTH_HEIGHT", "GAP"])).toBe("dimension");
    expect(tokenType("weight/medium", "FLOAT", ["FONT_WEIGHT"])).toBe("fontWeight");
    expect(tokenType("Font/Sans", "STRING", ["FONT_FAMILY"])).toBe("fontFamily");
    const motion: ExportCollection = {
      name: "Platform",
      modes: [{ id: "1", name: "Web" }],
      variables: [{ name: "motion/loop", type: "duration", values: { 1: { kind: "number", value: 1500, unit: unitOf("duration") } } }],
    };
    expect(exportCollection(motion, "css")).toBe(":root {\n  --motion-loop: 1500ms;\n}\n");
    expect(JSON.parse(exportCollection(motion, "json")).motion.loop).toEqual({ $type: "duration", $value: "1500ms" });
  });
  it("finds names that collide in CSS", () => {
    expect(duplicateName({ ...collection, variables: [...collection.variables, { ...collection.variables[0], name: "color bg" }] })).toBe("color bg");
  });
});

describe("Contrast Check", () => {
  it("uses 3:1 for large text", () => {
    expect(isLarge(24, 400)).toBe(true);
    expect(isLarge(19, 700)).toBe(true);
    expect(isLarge(19, 400)).toBe(false);
  });
  it("checks text on its background, with opacity", () => {
    const black = { r: 0, g: 0, b: 0 };
    const white = { r: 1, g: 1, b: 1 };
    expect(checkText(black, 1, white, 14, 400)).toMatchObject({ pass: true, label: "AAA", min: 4.5 });
    expect(checkText(black, 0.3, white, 14, 400)).toMatchObject({ pass: false, label: "Fails" });
    expect(checkText(black, 0.45, white, 24, 400)).toMatchObject({ pass: true, min: 3 });
  });
});

describe("Spacing Checker", () => {
  it("reads the Lite space scale", () => {
    expect(SCALE.slice(0, 10)).toEqual([4, 8, 12, 16, 20, 24, 32, 40, 48, 64]);
  });
  it("finds the nearest step; ties go up", () => {
    expect(nearest(15)).toBe(16);
    expect(nearest(10)).toBe(12);
    expect(nearest(2)).toBe(4);
    expect(nearest(0)).toBe(0);
    expect(onScale(13)).toBe(false);
    expect(onScale(0)).toBe(true);
  });
});

describe("File Cleanup", () => {
  const alias = (id: string) => ({ type: "VARIABLE_ALIAS", id });
  it("finds aliases at any depth and the variables a prototype sets", () => {
    const used = new Set<string>();
    collect([{ type: "SOLID", boundVariables: { color: alias("a") } }, null, Symbol("mixed")], used);
    collect([{ actions: [{ type: "SET_VARIABLE", variableId: "b", variableValue: { type: "VARIABLE_ALIAS", value: alias("c") } }] }], used);
    expect([...used]).toEqual(["a", "b", "c"]);
  });
  it("reads component properties only where they are", () => {
    const used = new Set<string>();
    const variant = {
      type: "COMPONENT",
      parent: { type: "COMPONENT_SET" },
      get componentPropertyDefinitions() {
        throw new Error("Can't read this on a variant");
      },
    };
    collectNode(variant as unknown as BaseNode, used);
    collectNode({ type: "INSTANCE", componentProperties: { Label: { boundVariables: { value: alias("d") } } } } as unknown as BaseNode, used);
    expect([...used]).toEqual(["d"]);
  });
});

describe("Layer Renamer", () => {
  const layer = { name: "Frame 12", parent: "Card", component: "Button", variant: "Primary", state: "Hover", index: 1 };
  it("applies a rule", () => {
    expect(applyRule("{component}/{variant}/{state}", layer)).toEqual({ name: "Button/Primary/Hover", missing: [] });
    expect(applyRule("{parent} / {name} {index}", layer).name).toBe("Card / Frame 12 1");
  });
  it("leaves empty tokens out without double separators", () => {
    expect(applyRule("{component}/{variant}/{state}", { ...layer, variant: "" })).toEqual({ name: "Button/Hover", missing: ["variant"] });
    expect(applyRule("{component} / {state}", { ...layer, state: "" }).name).toBe("Button");
  });
});

describe("State Generator", () => {
  it("names variants with a State property", () => {
    expect(variantName({}, "Hover")).toBe("State=Hover");
    expect(variantName({ Size: "md", State: "Default" }, "Pressed")).toBe("Size=md, State=Pressed");
  });
  it("reads states a set already has", () => {
    expect([...existingStates(["Size=md, State=Default", "Size=md, State=Hover", "Size=lg"])]).toEqual(["default", "hover"]);
  });
});

describe("Content Filler (ID)", () => {
  it("is repeatable for a seed", () => {
    expect(random(1)()).toBe(random(1)());
    expect(generate("names", 5, 42)).toEqual(generate("names", 5, 42));
  });
  it("never repeats a value", () => {
    for (const kind of ["names", "addresses", "phones", "prices"] as const) {
      const values = generate(kind, 200, 7);
      expect(new Set(values).size).toBe(values.length);
      expect(values.length).toBe(200);
    }
  });
  it("formats Indonesian phones and prices", () => {
    expect(generate("phones", 1, 3)[0]).toMatch(/^\+62 8\d{2}-\d{4}-\d{4}$/);
    expect(generate("prices", 1, 3)[0]).toMatch(/^Rp \d{1,3}(\.\d{3})+$/);
  });
});
