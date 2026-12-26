#!/usr/bin/env node
/**
 * Lite for the WinUI controls: tokens/*.json → native/windows/LiteDS.Components/LiteComponents.xaml.
 *
 * WinUI controls read their colors from named resources ("lightweight styling"). This file gives those names Lite
 * values in Light and Dark, so every system control turns into its Lite component and keeps its own template, keyboard
 * and Narrator support. High contrast is left to the system.
 *
 * native/windows/winui-colors.json lists the names, grouped by the WinUI color each one uses. COLORS maps those WinUI
 * colors to Lite tokens; KEYS holds the few names where Lite differs from that. Run `npm run tokens` after a change.
 */
const { mkdirSync, readFileSync, writeFileSync } = require("node:fs");
const { dirname, join } = require("node:path");
const { ROOT, load, resolveHex, semanticModes } = require("./build-tokens.js");

const OUT = join(ROOT, "native/windows/LiteDS.Components/LiteComponents.xaml");

/** WinUI color → Lite token. `field` and `field-focus` are the box of a text field, with its stronger bottom edge. */
const COLORS = {
  TextFillColorPrimaryBrush: "fg",
  TextFillColorSecondaryBrush: "fg-muted",
  TextFillColorTertiaryBrush: "fg-muted",
  TextFillColorDisabledBrush: "fg-subtle",
  TextFillColorInverseBrush: "bg",
  TemporaryTextFillColorDisabled: "fg-subtle",
  AccentTextFillColorPrimaryBrush: "link",
  AccentTextFillColorSecondaryBrush: "link",
  AccentTextFillColorTertiaryBrush: "link",
  AccentTextFillColorDisabledBrush: "fg-subtle",
  TextOnAccentFillColorPrimary: "primary-fg",
  TextOnAccentFillColorPrimaryBrush: "primary-fg",
  TextOnAccentFillColorSecondaryBrush: "primary-fg",
  TextOnAccentFillColorSelectedTextBrush: "primary-fg",
  TextOnAccentFillColorDisabled: "fg-subtle",
  TextOnAccentFillColorDisabledBrush: "fg-subtle",
  TextOnAccentAAFillColorPrimary: "primary-fg",
  AccentFillColorDefaultBrush: "primary",
  AccentFillColorSecondaryBrush: "primary-hover",
  AccentFillColorTertiaryBrush: "primary-hover",
  AccentFillColorDisabledBrush: "muted",
  AccentFillColorSelectedTextBackgroundBrush: "primary",
  AccentAAFillColorDefaultBrush: "primary",
  ControlFillColorDefaultBrush: "bg",
  ControlFillColorSecondaryBrush: "muted",
  ControlFillColorTertiaryBrush: "muted",
  ControlFillColorDisabledBrush: "surface",
  ControlFillColorInputActiveBrush: "bg",
  ControlFillColorTransparent: "transparent",
  ControlFillColorTransparentBrush: "transparent",
  ControlAltFillColorSecondaryBrush: "bg",
  ControlAltFillColorTertiary: "muted",
  ControlAltFillColorTertiaryBrush: "muted",
  ControlAltFillColorQuarternary: "muted",
  ControlAltFillColorQuarternaryBrush: "muted",
  ControlAltFillColorDisabled: "surface",
  ControlAltFillColorDisabledBrush: "surface",
  ControlSolidFillColorDefaultBrush: "bg",
  ControlStrongFillColorDefaultBrush: "line-strong",
  ControlStrongFillColorDisabledBrush: "muted",
  ControlOnImageFillColorDefaultBrush: "bg",
  ControlOnImageFillColorSecondaryBrush: "muted",
  ControlOnImageFillColorTertiaryBrush: "muted",
  ControlOnImageFillColorDisabledBrush: "surface",
  SubtleFillColorTransparent: "transparent",
  SubtleFillColorTransparentBrush: "transparent",
  SubtleFillColorSecondaryBrush: "muted",
  SubtleFillColorTertiaryBrush: "muted",
  SubtleFillColorDisabledBrush: "transparent",
  ControlStrokeColorDefaultBrush: "line",
  ControlStrokeColorOnAccentTertiaryBrush: "primary-hover",
  // The outline of a check box, radio button or switch is all there is to see of it, so it takes a readable color.
  ControlStrongStrokeColorDefault: "fg-muted",
  ControlStrongStrokeColorDefaultBrush: "fg-muted",
  ControlStrongStrokeColorDisabled: "line-strong",
  ControlStrongStrokeColorDisabledBrush: "line-strong",
  ControlElevationBorderBrush: "line",
  AccentControlElevationBorderBrush: "transparent",
  CircleElevationBorderBrush: "transparent",
  TextControlElevationBorderBrush: "field",
  TextControlElevationBorderFocusedBrush: "field-focus",
  CardBackgroundFillColorDefaultBrush: "bg",
  CardBackgroundFillColorSecondaryBrush: "bg",
  CardStrokeColorDefault: "line",
  CardStrokeColorDefaultBrush: "line",
  CardStrokeColorDefaultSolidBrush: "line",
  SurfaceStrokeColorDefaultBrush: "line",
  SurfaceStrokeColorFlyoutBrush: "line",
  DividerStrokeColorDefaultBrush: "line",
  FocusStrokeColorOuterBrush: "ring",
  FocusStrokeColorInnerBrush: "bg",
  SolidBackgroundFillColorBaseBrush: "bg",
  SolidBackgroundFillColorTertiaryBrush: "bg",
  SolidBackgroundFillColorTransparent: "transparent",
  LayerFillColorDefaultBrush: "bg",
  LayerFillColorAltBrush: "bg",
  LayerOnMicaBaseAltFillColorDefaultBrush: "bg",
  LayerOnMicaBaseAltFillColorSecondaryBrush: "muted",
  LayerOnMicaBaseAltFillColorTransparentBrush: "transparent",
  // Menus, flyouts and tooltips are solid in Lite: blur is only for bars.
  AcrylicInAppFillColorDefaultBrush: "bg",
  AcrylicBackgroundFillColorDefaultBrush: "bg",
  DesktopAcrylicTransparentBrush: "bg",
  SmokeFillColorDefaultBrush: "material-scrim",
  SystemFillColorAttentionBrush: "info",
  SystemFillColorAttentionBackgroundBrush: "info-subtle",
  SystemFillColorSuccessBrush: "success",
  SystemFillColorSuccessBackgroundBrush: "success-subtle",
  SystemFillColorCaution: "warning",
  SystemFillColorCautionBrush: "warning",
  SystemFillColorCautionBackgroundBrush: "warning-subtle",
  SystemFillColorCritical: "danger",
  SystemFillColorCriticalBrush: "danger",
  SystemFillColorCriticalBackgroundBrush: "danger-subtle",
  SystemControlTransparentBrush: "transparent",
  SystemControlForegroundBaseHighBrush: "fg",
  SystemControlForegroundBaseLowBrush: "line-strong",
  SystemControlDisabledBaseMediumLowBrush: "fg-subtle",
  SystemControlHighlightAltBaseMediumHighBrush: "fg-muted",
  SystemControlHighlightChromeAltLowBrush: "fg",
  SystemControlBackgroundBaseLowBrush: "muted",
  SystemControlBackgroundBaseMediumLowBrush: "line-strong",
  SystemControlBackgroundChromeMediumLowBrush: "bg",
  SystemControlPageBackgroundMediumAltMediumBrush: "material-scrim",
  SystemControlTransientBorderBrush: "line",
};

/** Names where the Lite component differs from the color WinUI shares between controls. */
const KEYS = {
  ComboBoxBorderBrush: "field",
  ComboBoxBorderBrushPointerOver: "field",
  ContentDialogBackground: "surface",
  NavigationViewDefaultPaneBackground: "surface",
  NavigationViewExpandedPaneBackground: "surface",
  NavigationViewTopPaneBackground: "surface",
  WindowCaptionBackground: "surface",
  WindowCaptionBackgroundDisabled: "surface",
  ProgressBarBackground: "line-strong",
  ProgressRingBackgroundThemeBrush: "muted",
  SelectorBarItemForeground: "fg-muted",
  SelectorBarItemForegroundPointerOver: "fg",
  SelectorBarItemForegroundPressed: "fg",
  SelectorBarItemDisabledPillFill: "line-strong",
  BreadcrumbBarForegroundBrush: "fg-muted",
  BreadcrumbBarNormalForegroundBrush: "fg-muted",
  BreadcrumbBarHoverForegroundBrush: "fg",
  BreadcrumbBarPressedForegroundBrush: "fg",
  BreadcrumbBarFocusForegroundBrush: "fg",
  BreadcrumbBarCurrentHoverForegroundBrush: "fg",
  BreadcrumbBarCurrentPressedForegroundBrush: "fg",
};

/** WinUI's accent shades, for controls and app styles that use the accent color directly. */
const ACCENTS = {
  light: { "": "primary", Light1: "primary", Light2: "primary", Light3: "primary", Dark1: "primary", Dark2: "link", Dark3: "primary-hover" },
  dark: { "": "primary", Light1: "primary-hover", Light2: "primary", Light3: "link", Dark1: "primary", Dark2: "primary", Dark3: "primary" },
};

const readNames = () => JSON.parse(readFileSync(join(ROOT, "native/windows/winui-colors.json"), "utf8"));

/** Every resource to write: [{ key, token }], the shared WinUI colors first, then the names of each control. */
function resources(names = readNames()) {
  const map = new Map();
  for (const [color, token] of Object.entries(COLORS)) if (color.endsWith("Brush")) map.set(color, token);
  map.set("ApplicationPageBackgroundThemeBrush", "bg");
  for (const [color, keys] of Object.entries(names)) {
    if (color.startsWith("$")) continue;
    if (!COLORS[color]) throw new Error(`No Lite token for the WinUI color ${color}`);
    for (const key of keys) map.set(key, COLORS[color]);
  }
  for (const [key, token] of Object.entries(KEYS)) {
    if (!map.has(key)) throw new Error(`WinUI has no color named ${key}`);
    map.set(key, token);
  }
  return [...map].map(([key, token]) => ({ key, token }));
}

function buildComponents(t = load(), names = readNames()) {
  const modes = new Map(semanticModes(t.semantic).map((c) => [c.name, c]));
  const color = (token, mode) => {
    // The hover color without its opacity: buttons fade between the two, and see-through black would turn dark on the way.
    if (token === "transparent") return `#00${color("muted", mode).slice(3)}`;
    const c = modes.get(token);
    if (!c) throw new Error(`Lite has no color token ${token}`);
    const hex = resolveHex(c[mode], t.primitives);
    return `#${(hex.slice(7, 9) + hex.slice(1, 7)).toUpperCase()}`;
  };
  /** A 1px box whose bottom edge has another color, as WinUI draws it: the edge ends at `offset` of 2px. */
  const field = (key, box, edge, offset) => [
    `      <LinearGradientBrush x:Key="${key}" MappingMode="Absolute" StartPoint="0,0" EndPoint="0,2">`,
    "        <LinearGradientBrush.RelativeTransform>",
    '          <ScaleTransform ScaleY="-1" CenterY="0.5" />',
    "        </LinearGradientBrush.RelativeTransform>",
    `        <GradientStop Offset="${offset}" Color="${edge}" />`,
    `        <GradientStop Offset="1.0" Color="${box}" />`,
    "      </LinearGradientBrush>",
  ];
  const L = [
    "<!-- Generated by scripts/build-windows-components.js from tokens/*.json. Do not edit by hand: run `npm run tokens`. -->",
    "<!-- Lite colors for the WinUI controls. No HighContrast colors on purpose: there the system colors stay. -->",
    "<ResourceDictionary",
    '    xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"',
    '    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">',
    "",
    "  <ResourceDictionary.ThemeDictionaries>",
  ];
  for (const [theme, mode] of [["Light", "light"], ["Dark", "dark"]]) {
    L.push(`    <ResourceDictionary x:Key="${theme}">`);
    for (const [shade, token] of Object.entries(ACCENTS[mode])) L.push(`      <Color x:Key="SystemAccentColor${shade}">${color(token, mode)}</Color>`);
    for (const { key, token } of resources(names)) {
      if (token === "field") L.push(...field(key, color("line", mode), color("line-strong", mode), "0.5"));
      else if (token === "field-focus") L.push(...field(key, color("line", mode), color("ring", mode), "1.0"));
      else if (key.endsWith("ForegroundColor")) L.push(`      <Color x:Key="${key}">${color(token, mode)}</Color>`);
      else L.push(`      <SolidColorBrush x:Key="${key}" Color="${color(token, mode)}" />`);
    }
    L.push("    </ResourceDictionary>");
  }
  L.push('    <ResourceDictionary x:Key="HighContrast" />', "  </ResourceDictionary.ThemeDictionaries>", "</ResourceDictionary>", "");
  return L.join("\n");
}

if (require.main === module) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buildComponents());
  console.log(`Wrote ${OUT.slice(ROOT.length + 1)}`);
}

module.exports = { OUT, buildComponents, resources };
