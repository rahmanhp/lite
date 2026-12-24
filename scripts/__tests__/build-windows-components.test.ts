import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { OUT, buildComponents, resources } from "../build-windows-components.js";

const xaml = buildComponents();
/** The value of one resource in one theme. */
const color = (theme: string, key: string) =>
  xaml.split(`<ResourceDictionary x:Key="${theme}">`)[1].match(new RegExp(`x:Key="${key}" Color="(#\\w+)"`))?.[1];

describe("Windows components", () => {
  it("LiteComponents.xaml matches the tokens (run `npm run tokens` after editing them)", () => {
    expect(readFileSync(OUT, "utf8")).toBe(xaml);
  });

  it("gives each control its Lite color in Light and Dark", () => {
    expect(color("Light", "AccentButtonBackground")).toBe("#FF1955FF");
    expect(color("Dark", "HyperlinkButtonForeground")).toBe("#FF6C9AFF");
    expect(color("Dark", "InfoBarErrorSeverityBackgroundBrush")).toBe("#FF450002");
    expect(color("Light", "ContentDialogSmokeFill")).toBe("#66000000");
  });

  it("writes every key once per theme and leaves high contrast to the system", () => {
    const keys = resources().map((r: { key: string }) => r.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(xaml).toContain('<ResourceDictionary x:Key="HighContrast" />');
  });
});
