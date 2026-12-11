"use client";

import { CopyButton } from "@/components/ui/code-block";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { tools } from "@/content/tools";
import { RATIOS, typeScale, typeScaleCss, type Ratio } from "@/lib/tools/type-scale";
import { ToolFrame } from "./tool-frame";
import { useToolState } from "./use-tool-state";

const t = tools.typeScale;
const DEFAULTS = { base: "16", ratio: "1.25" as Ratio, font: "sans" as keyof typeof t.fonts };
const FONTS = { sans: "var(--font-sans)", system: "ui-sans-serif, system-ui, sans-serif", serif: "ui-serif, Georgia, serif" };

/** Figma `Tool / Type scale`: a base size and a ratio make five steps, previewed in real text and copied as CSS. */
export function TypeScaleTool() {
  const [state, setState] = useToolState("type-scale", DEFAULTS);
  const size = Number(state.base);
  const valid = Number.isFinite(size) && size >= 10 && size <= 32;
  const steps = typeScale(valid ? size : 16, state.ratio);

  return (
    <ToolFrame title={t.title} action={<CopyButton text={typeScaleCss(steps)} label={t.copy} copiedLabel={tools.copied} />}>
      <div className="grid gap-6 md:grid-cols-[12rem_1fr]">
        <div className="flex flex-col gap-4">
          <Field invalid={!valid}>
            <FieldLabel>{t.base}</FieldLabel>
            <FieldControl>
              <Input type="number" inputMode="numeric" min={10} max={32} value={state.base} onChange={(e) => setState((s) => ({ ...s, base: e.target.value }))} />
            </FieldControl>
            {!valid && <FieldMessage>{t.invalid}</FieldMessage>}
          </Field>
          <Field>
            <FieldLabel>{t.ratio}</FieldLabel>
            <Select value={state.ratio} onValueChange={(ratio) => setState((s) => ({ ...s, ratio: ratio as Ratio }))}>
              <FieldControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FieldControl>
              <SelectContent>
                {(Object.keys(RATIOS) as Ratio[]).map((r) => (
                  <SelectItem key={r} value={r}>
                    {t.ratioLabel(RATIOS[r], r)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t.font}</FieldLabel>
            <Select value={state.font} onValueChange={(font) => setState((s) => ({ ...s, font: font as typeof s.font }))}>
              <FieldControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FieldControl>
              <SelectContent>
                {(Object.keys(t.fonts) as (keyof typeof t.fonts)[]).map((f) => (
                  <SelectItem key={f} value={f}>
                    {t.fonts[f]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <dl className="flex min-w-0 flex-col gap-3 overflow-hidden" style={{ fontFamily: FONTS[state.font] }}>
          {steps.map((s) => (
            <div key={s.name} className="flex items-baseline gap-4">
              <dt className="w-16 shrink-0 font-sans text-caption text-fg-muted">{t.step(s.name, s.size)}</dt>
              <dd className="truncate font-medium text-fg" style={{ fontSize: s.size, lineHeight: `${s.lineHeight}px`, letterSpacing: s.tracking }}>
                {t.sample}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </ToolFrame>
  );
}
