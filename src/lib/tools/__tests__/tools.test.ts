import { describe, expect, it } from "vitest";
import { contrast, formatRatio, generateScale, level, nearestPassing, parseHex, semanticColors, toHex } from "../color";
import { convertTokens } from "../tokens";
import { typeScale, typeScaleCss } from "../type-scale";

const hex = (s: string) => parseHex(s)!;

describe("color", () => {
  it("reads and writes hex", () => {
    expect(parseHex("#fff")).toEqual({ r: 1, g: 1, b: 1 });
    expect(parseHex("1a4df5")).not.toBeNull();
    expect(parseHex("#12")).toBeNull();
    expect(toHex(hex("#1a4df5"))).toBe("#1A4DF5");
  });

  it("measures contrast like WCAG", () => {
    expect(contrast(hex("#000"), hex("#fff"))).toBeCloseTo(21, 5);
    expect(formatRatio(contrast(hex("#5C6370"), hex("#FFFFFF")))).toBe("6.0");
    expect(level(4.49)).toBe("AA Large");
    expect(level(4.5)).toBe("AA");
    expect(level(2.9)).toBe("Fail");
  });

  it("keeps the base color as step 600 and gets darker step by step", () => {
    const scale = generateScale(hex("#1A4DF5"), "11");
    expect(scale.map((s) => s.step)).toEqual(["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"]);
    expect(scale[6].hex).toBe("#1A4DF5");
    const white = hex("#fff");
    for (let i = 1; i < scale.length; i++) expect(contrast(scale[i].rgb, white)).toBeGreaterThan(contrast(scale[i - 1].rgb, white));
  });

  it("suggests the nearest Lite color that passes", () => {
    const pick = nearestPassing(hex("#A3A3A3"), hex("#FFFFFF"), 4.5);
    expect(pick?.name).toMatch(/^neutral-/);
    expect(contrast(pick!.rgb, hex("#fff"))).toBeGreaterThanOrEqual(4.5);
  });

  it("resolves Lite semantic colors per mode", () => {
    expect(semanticColors("light").bg.toLowerCase()).toBe("#ffffff");
    expect(semanticColors("dark").bg.toLowerCase()).toBe("#0a0a0a");
  });
});

describe("type scale", () => {
  it("multiplies the base by the ratio and keeps line heights on the 4px grid", () => {
    const steps = typeScale(16, "1.25");
    expect(steps.map((s) => s.size)).toEqual([39, 31, 25, 20, 16]);
    for (const s of steps) expect(s.lineHeight % 4).toBe(0);
    expect(typeScaleCss(steps)).toContain("--text-base: 1rem;");
  });
});

describe("token converter", () => {
  const input = JSON.stringify({ blue: { 600: { $type: "color", $value: "#1A4DF5" } }, color: { primary: { $type: "color", $value: "{blue.600}" } } });

  it("keeps aliases as variables in CSS and Tailwind", () => {
    const css = convertTokens(input, "css");
    expect(css.ok && css.output).toContain("--color-primary: var(--blue-600);");
    const tw = convertTokens(input, "tailwind");
    expect(tw.ok && tw.output.startsWith("@theme {")).toBe(true);
  });

  it("resolves aliases in JSON and TypeScript", () => {
    const json = convertTokens(input, "json");
    expect(json.ok && JSON.parse(json.output)["color-primary"]).toBe("#1A4DF5");
    const ts = convertTokens(input, "ts");
    expect(ts.ok && ts.output).toContain('"color-primary": "#1A4DF5"');
  });

  it("reads Style Dictionary files and reports bad input", () => {
    const sd = convertTokens(JSON.stringify({ size: { sm: { value: "8px" } } }), "css");
    expect(sd.ok && sd.output).toContain("--size-sm: 8px;");
    expect(convertTokens("{", "css")).toEqual({ ok: false, error: "json" });
    expect(convertTokens("{}", "css")).toEqual({ ok: false, error: "empty" });
  });
});
