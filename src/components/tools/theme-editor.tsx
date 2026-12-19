"use client";

import type { CSSProperties } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/code-block";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { tools } from "@/content/tools";
import { contrast, formatRatio, level, parseHex, semanticColors, shift, toHex, type Mode } from "@/lib/tools/color";
import { ToolFrame } from "./tool-frame";
import { useToolState } from "./use-tool-state";
import { useToolToast } from "./use-tool-toast";

const t = tools.theme;
const ROLES = ["primary", "bg", "surface", "fg", "line"] as const;
type Role = (typeof ROLES)[number];
type Edits = Record<Mode, Partial<Record<Role, string>>>;

const BASE: Record<Mode, Record<string, string>> = { light: semanticColors("light"), dark: semanticColors("dark") };
const DEFAULTS = { dark: false, edits: { light: {}, dark: {} } as Edits };

/** Every semantic color of one mode with the edits applied; primary also sets its hover, link, ring and text color. */
function themeColors(mode: Mode, edits: Edits): Record<string, string> {
  const colors = { ...BASE[mode], ...edits[mode] };
  const primary = edits[mode].primary && parseHex(edits[mode].primary);
  if (primary) {
    const hex = toHex(primary);
    const white = { r: 1, g: 1, b: 1 };
    const black = parseHex(BASE.light.fg)!;
    Object.assign(colors, {
      "primary-hover": toHex(shift(primary, mode === "light" ? -0.07 : 0.07)),
      "primary-fg": contrast(white, primary) >= contrast(black, primary) ? "#FFFFFF" : toHex(black),
      link: hex,
      ring: hex,
    });
  }
  return colors;
}

const cssVars = (colors: Record<string, string>) => Object.fromEntries(Object.entries(colors).map(([k, v]) => [`--color-${k}`, v])) as CSSProperties;

/** Figma `Tool / Theme editor`: change Lite roles per mode, preview real components, export CSS or a Figma variables file. */
export function ThemeEditor() {
  const [state, setState] = useToolState("theme-editor", DEFAULTS);
  const { notify, toast } = useToolToast();
  const mode: Mode = state.dark ? "dark" : "light";
  const colors = themeColors(mode, state.edits);
  const ratio = (a: string, b: string) => {
    const [x, y] = [parseHex(a), parseHex(b)];
    return x && y ? contrast(x, y) : 1;
  };
  const checks = [
    { label: t.checks.text, value: ratio(colors.fg, colors.bg) },
    { label: t.checks.primary, value: ratio(colors["primary-fg"], colors.primary) },
  ];

  const edited = (m: Mode) => {
    const all = themeColors(m, state.edits);
    const keys = Object.keys(all).filter((k) => all[k] !== BASE[m][k]);
    return Object.fromEntries(keys.map((k) => [k, all[k]]));
  };
  const css = () => {
    const block = (selector: string, c: Record<string, string>) =>
      `${selector} {\n${Object.entries(c)
        .map(([k, v]) => `  --color-${k}: ${v};`)
        .join("\n")}\n}`;
    return `${block(":root", edited("light"))}\n\n${block(':root[data-theme="dark"]', edited("dark"))}\n`;
  };
  const download = () => {
    const [light, dark] = [themeColors("light", state.edits), themeColors("dark", state.edits)];
    const color = Object.fromEntries(
      Object.keys(light).map((k) => [k, { $type: "color", $value: light[k], $extensions: { "liteds.modes": { light: light[k], dark: dark[k] } } }]),
    );
    const url = URL.createObjectURL(new Blob([JSON.stringify({ color }, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "liteds-theme.json" });
    a.click();
    URL.revokeObjectURL(url);
    notify(tools.toast.downloaded, "liteds-theme.json");
  };

  return (
    <ToolFrame title={t.title}>
      <div className="grid gap-5 md:grid-cols-[14rem_1fr]">
        <div className="flex flex-col gap-2">
          {ROLES.map((role) => (
            <label key={role} className="flex h-10 items-center gap-3 rounded-md border border-line px-2.5 text-small text-fg">
              <input
                type="color"
                aria-label={t.picker(t.roles[role])}
                value={(colors[role] ?? "#000000").toLowerCase()}
                onChange={(e) => setState((s) => ({ ...s, edits: { ...s.edits, [mode]: { ...s.edits[mode], [role]: e.target.value.toUpperCase() } } }))}
                className="size-5 shrink-0 cursor-pointer rounded-sm border border-line"
              />
              <span className="flex-1 font-medium">{t.roles[role]}</span>
              <code className="min-w-0 font-mono text-caption wrap-break-word text-fg-muted">{role}</code>
            </label>
          ))}
          <div className="mt-1 flex items-center gap-2">
            <Switch id="theme-dark" checked={state.dark} onCheckedChange={(dark) => setState((s) => ({ ...s, dark }))} />
            <Label htmlFor="theme-dark">{t.dark}</Label>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" onClick={download}>
              {t.download}
            </Button>
            <CopyButton text={css()} label={t.copyCss} copiedLabel={tools.copied} />
            <Button size="sm" variant="ghost" onClick={() => setState(DEFAULTS)}>
              {t.reset}
            </Button>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div role="group" aria-label={t.preview} style={cssVars(colors)} className="flex flex-col gap-3 rounded-lg bg-surface p-4 text-fg sm:p-5">
            <div className="flex flex-col gap-3 rounded-lg border border-line bg-bg p-4">
              <p className="text-body font-semibold">{t.invite}</p>
              <Field>
                <FieldLabel className="sr-only">{t.email}</FieldLabel>
                <FieldControl>
                  <Input type="email" placeholder={t.emailPlaceholder} />
                </FieldControl>
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button size="sm">{t.send}</Button>
                <Button size="sm" variant="secondary">
                  {t.copyLink}
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Badge variant="success">{t.saved}</Badge>
              <div className="flex items-center gap-2">
                <Checkbox id="theme-remember" defaultChecked />
                <Label htmlFor="theme-remember">{t.remember}</Label>
              </div>
              <Switch defaultChecked aria-label={t.notify} />
            </div>
          </div>
          <ul className="flex flex-wrap gap-2" aria-live="polite">
            {checks.map((c) => (
              <li key={c.label}>
                <Badge variant={c.value >= 4.5 ? "success" : c.value >= 3 ? "warning" : "danger"}>
                  {c.label} · {level(c.value)} {formatRatio(c.value)}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {toast}
    </ToolFrame>
  );
}
