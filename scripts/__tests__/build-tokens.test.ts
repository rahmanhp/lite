import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OUTPUTS, ROOT, buildCss, buildKotlin, buildReactNative, buildSwift, buildXaml } from "../build-tokens.js";

describe("token build", () => {
  it.each(OUTPUTS.map((o: { path: string; build: () => string }) => [o.path, o.build]))(
    "%s matches tokens/*.json (run `npm run tokens` after editing them)",
    (path, build) => {
      expect(readFileSync(join(ROOT, path), "utf8")).toBe(build());
    },
  );

  it("maps Figma names to CSS names and keeps both modes", () => {
    const css = buildCss();
    expect(css).toContain("--liteds-blue-600: #1955ff;");
    expect(css).toContain("--color-primary: var(--liteds-blue-600);");
    expect(css).toMatch(/prefers-color-scheme: dark[\s\S]*--color-link: var\(--liteds-blue-400\);/);
    expect(css).toContain("--text-h1: 2.25rem;");
    expect(css).toContain("--ease-out: cubic-bezier(0.22, 1, 0.36, 1);");
  });

  it("has the Figma Display styles and materials", () => {
    const css = buildCss();
    expect(css).toContain("--text-display-hero: 6.5rem;");
    expect(css).toContain("--text-display-hero-mobile: 2.75rem;");
    expect(css).toContain("--text-h1-mobile: 1.875rem;");
    expect(css).toContain("--color-material-scrim: #00000066;");
    expect(css).toMatch(/prefers-color-scheme: dark[\s\S]*--color-material-scrim: #00000099;/);
    expect(css).toContain("--blur-bar: 8px;");
    expect(css).not.toContain("--blur-scrim");
  });

  it("writes the native outputs from the same tokens and each platform's column", () => {
    const swift = buildSwift();
    expect(swift).toContain("public static let bg = SwiftUI.Color(liteLight: 0xFFFFFFFF, dark: 0x0A0A0AFF)");
    expect(swift).toMatch(/#if os\(macOS\)\n {4}public static let sizeTarget: CGFloat = 28\n {4}#else\n {4}public static let sizeTarget: CGFloat = 44/);
    expect(swift).toContain("public static let `default`: CGFloat = 1");
    const kotlin = buildKotlin();
    expect(kotlin).toContain("public val Blue600: Color = Color(0xFF1955FF)");
    expect(kotlin).toContain("materialScrim = Color(0x99000000),");
    expect(kotlin).toContain("public val SizeTarget: Dp = 48.dp");
    // Kotlin comments nest: a `/*` inside a doc comment would open another one and break the file.
    for (const doc of kotlin.match(/\/\*\*.*/g) ?? []) expect(doc.slice(3)).not.toContain("/*");
    const xaml = buildXaml();
    expect(xaml).toContain('<Color x:Key="LitePrimaryColor">#FF1955FF</Color>');
    expect(xaml).toContain('<x:Double x:Key="LitePlatformSizeTarget">40</x:Double>');
  });

  it("writes the React Native package: both formats with the same values, and types for every export", () => {
    const files = buildReactNative();
    const load = (scheme: string) => {
      const native = {
        Platform: { select: (o: Record<string, unknown>) => o.android ?? o.default },
        useColorScheme: () => scheme,
      };
      const cjs = { exports: {} as Record<string, never> };
      new Function("module", "require", files["index.cjs"])(cjs, () => native);
      return cjs.exports as Record<string, never>;
    };
    const lite = load("dark") as unknown as {
      useLiteColors: () => Record<string, string>;
      lightColors: Record<string, string>;
      darkColors: Record<string, string>;
      platform: Record<string, number>;
      space: Record<string, number>;
      text: Record<string, object>;
      shadow: Record<string, string>;
    };
    expect(lite.useLiteColors()).toBe(lite.darkColors);
    expect(lite.lightColors).toMatchObject({ bg: "#ffffff", primary: "#1955ff", materialBar: "#ffffffbf" });
    expect(lite.darkColors.bg).toBe("#0a0a0a");
    expect(lite.platform.sizeTarget).toBe(48);
    expect(lite.space[4]).toBe(16);
    expect(lite.text.h1).toEqual({ fontSize: 36, lineHeight: 44, fontWeight: "600", letterSpacing: -0.72 });
    expect(lite.shadow.sm).toBe("0 1px 2px 0 #0000000d");
    for (const name of Object.keys(lite)) {
      expect(files["index.js"]).toMatch(new RegExp(`export (const|function) ${name}\\b`));
      expect(files["index.d.ts"]).toMatch(new RegExp(`export declare (const|function) ${name}\\b`));
    }
  });
});
