"use client";

import { CodeBlock } from "@/components/ui/code-block";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { tools } from "@/content/tools";
import { convertTokens, type Output } from "@/lib/tools/tokens";
import { ToolFrame } from "./tool-frame";
import { useToolState } from "./use-tool-state";

const t = tools.converter;
const SAMPLE = `{
  "blue": {
    "600": { "$type": "color", "$value": "#1A4DF5" }
  },
  "color": {
    "primary": { "$type": "color", "$value": "{blue.600}" }
  }
}`;
const DEFAULTS = { from: "w3c" as keyof typeof t.fromOptions, to: "css" as Output, input: SAMPLE };

/**
 * Figma `Tool / Token converter`: tokens in, CSS variables, a Tailwind theme, flat JSON or TypeScript out. W3C files,
 * Figma variables exports and Style Dictionary files share one reader (`$value` or `value`), so "From" only labels it.
 */
export function TokenConverter() {
  const [state, setState] = useToolState("token-converter", DEFAULTS);
  const result = convertTokens(state.input, state.to);

  return (
    <ToolFrame title={t.title}>
      {/* Both columns share rows (subgrid), so the labels and the two boxes line up and match in height. */}
      <div className="grid gap-x-4 gap-y-3 md:grid-cols-2">
        <div className="row-span-4 grid min-w-0 grid-rows-subgrid gap-y-3">
          <Select value={state.from} onValueChange={(from) => setState((s) => ({ ...s, from: from as typeof s.from }))}>
            <SelectTrigger aria-label={t.from}>
              <span className="text-fg-muted">{t.from}:</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(t.fromOptions) as (keyof typeof t.fromOptions)[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {t.fromOptions[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Field invalid={!result.ok} className="contents">
            <FieldLabel className="self-end">{t.input}</FieldLabel>
            <FieldControl>
              <Textarea
                spellCheck={false}
                value={state.input}
                onChange={(e) => setState((s) => ({ ...s, input: e.target.value }))}
                className="h-72 resize-none font-mono text-code"
              />
            </FieldControl>
            {result.ok ? <span aria-hidden="true" /> : <FieldMessage>{t.errors[result.error]}</FieldMessage>}
          </Field>
        </div>
        <div className="row-span-4 grid min-w-0 grid-rows-subgrid gap-y-3">
          <Select value={state.to} onValueChange={(to) => setState((s) => ({ ...s, to: to as Output }))}>
            <SelectTrigger aria-label={t.to}>
              <span className="text-fg-muted">{t.to}:</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(t.toOptions) as Output[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {t.toOptions[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-end justify-between gap-2">
            <p className="text-small font-medium text-fg">{t.output}</p>
            <p className="text-caption text-fg-muted" aria-live="polite">
              {result.ok ? t.count(result.count) : ""}
            </p>
          </div>
          <CodeBlock code={result.ok ? result.output : ""} title={t.files[state.to]} copyLabel={t.copy} copiedLabel={tools.copied} className="flex h-72 flex-col [&_pre]:min-h-0 [&_pre]:flex-1 [&_pre]:overflow-auto" />
        </div>
      </div>
    </ToolFrame>
  );
}
