"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { tools } from "@/content/tools";
import { cn } from "@/lib/cn";
import { contrast, formatRatio, generateScale, level, parseHex, type Level, type ScaleSize } from "@/lib/tools/color";
import { ColorField } from "./color-field";
import { ToolFrame } from "./tool-frame";
import { useToolState } from "./use-tool-state";

const t = tools.palette;
const WHITE = { r: 1, g: 1, b: 1 };
const DEFAULTS = { base: "#1A4DF5", name: "blue", size: "11" as ScaleSize };
const TONE: Record<Level, "success" | "warning" | "danger"> = { AAA: "success", AA: "success", "AA Large": "warning", Fail: "danger" };

type Format = keyof typeof t.formats;

/** Figma `Tool / Palette generator`: a base color becomes step 600 of an even OKLCH scale, with contrast checks. */
export function PaletteGenerator() {
  const [state, setState] = useToolState("palette", DEFAULTS);
  const [copied, setCopied] = useState<Format | null>(null);
  const base = parseHex(state.base);
  const nameOk = /^[a-z][a-z0-9-]*$/i.test(state.name);
  const name = nameOk ? state.name.toLowerCase() : DEFAULTS.name;
  const scale = generateScale(base ?? parseHex(DEFAULTS.base)!, state.size);
  const at = (step: string) => scale.find((s) => s.step === step)!;
  const darkest = scale[scale.length - 1];
  const pairs = [
    { fg: at("600"), bg: { step: t.white, rgb: WHITE } },
    { fg: at("400"), bg: darkest },
  ].map(({ fg, bg }) => {
    const ratio = contrast(fg.rgb, bg.rgb);
    return { label: t.pair(fg.step, bg.step, level(ratio), formatRatio(ratio)), tone: TONE[level(ratio)] };
  });

  const exportAs = async (format: Format) => {
    const text =
      format === "w3c"
        ? JSON.stringify({ color: { [name]: Object.fromEntries(scale.map((s) => [s.step, { $type: "color", $value: s.hex }])) } }, null, 2)
        : `${format === "css" ? ":root" : "@theme"} {\n${scale.map((s) => `  --${format === "css" ? "" : "color-"}${name}-${s.step}: ${s.hex};`).join("\n")}\n}`;
    await navigator.clipboard?.writeText(text);
    setCopied(format);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <ToolFrame title={t.title}>
      <div className="grid gap-6 md:grid-cols-[14rem_1fr]">
        <div className="flex flex-col gap-4">
          <ColorField label={t.base} pickerLabel={t.basePicker} error={t.invalid} value={state.base} onChange={(base) => setState((s) => ({ ...s, base }))} />
          <Field invalid={!nameOk}>
            <FieldLabel>{t.name}</FieldLabel>
            <FieldControl>
              <Input value={state.name} onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))} spellCheck={false} autoComplete="off" />
            </FieldControl>
            {!nameOk && <FieldMessage>{t.invalidName}</FieldMessage>}
          </Field>
          <Field>
            <FieldLabel>{t.steps}</FieldLabel>
            <Select value={state.size} onValueChange={(size) => setState((s) => ({ ...s, size: size as ScaleSize }))}>
              <FieldControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FieldControl>
              <SelectContent>
                {Object.entries(t.sizes).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="w-full">{t.export}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {(Object.keys(t.formats) as Format[]).map((format) => (
                <DropdownMenuItem key={format} onSelect={() => exportAs(format)}>
                  {t.formats[format]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <span role="status" className="sr-only">
            {copied ? tools.copied : ""}
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <ol aria-label={t.scale(name)} className="grid" style={{ gridTemplateColumns: `repeat(${scale.length}, minmax(0, 1fr))` }}>
            {scale.map((s, i) => (
              <li key={s.step} className="flex flex-col items-center gap-2">
                <span
                  className={cn("h-16 w-full sm:h-24", i === 0 && "rounded-l-md", i === scale.length - 1 && "rounded-r-md")}
                  style={{ backgroundColor: s.hex }}
                  title={s.hex}
                />
                <span aria-hidden="true" className={cn("text-caption text-fg-muted", i % 2 === 1 && "max-sm:invisible")}>
                  {s.step}
                </span>
                <span className="sr-only">
                  {s.step} {s.hex}
                </span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            {pairs.map((p) => (
              <Badge key={p.label} variant={p.tone}>
                {p.label}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </ToolFrame>
  );
}
