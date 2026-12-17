"use client";

import { ArrowsChangeVerticalStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { tools } from "@/content/tools";
import { contrast, formatRatio, nearestPassing, parseHex } from "@/lib/tools/color";
import { ColorField } from "./color-field";
import { ToolFrame } from "./tool-frame";
import { useToolState } from "./use-tool-state";

const t = tools.contrast;
const DEFAULTS = { fg: "#5C6370", bg: "#FFFFFF" };
const CHECKS = [
  { key: "normal", min: 4.5 },
  { key: "large", min: 3 },
  { key: "aaa", min: 7 },
  { key: "ui", min: 3 },
] as const;

/** Figma `Tool / Contrast checker`: the WCAG 2.1 ratio of two colors, four checks and the nearest Lite color that passes. */
export function ContrastChecker() {
  const [state, setState] = useToolState("contrast", DEFAULTS);
  const fg = parseHex(state.fg);
  const bg = parseHex(state.bg);
  const ratio = fg && bg ? contrast(fg, bg) : null;
  const suggestion = fg && bg && ratio !== null && ratio < 4.5 ? nearestPassing(fg, bg, 4.5) : null;

  return (
    <ToolFrame title={t.title}>
      <div className="grid gap-5 md:grid-cols-[14rem_1fr]">
        <div className="flex flex-col gap-4">
          <ColorField label={t.text} pickerLabel={t.textPicker} error={t.invalid} value={state.fg} onChange={(v) => setState((s) => ({ ...s, fg: v }))} />
          <ColorField label={t.background} pickerLabel={t.backgroundPicker} error={t.invalid} value={state.bg} onChange={(v) => setState((s) => ({ ...s, bg: v }))} />
          <Button variant="secondary" onClick={() => setState((s) => ({ fg: s.bg, bg: s.fg }))}>
            <ArrowsChangeVerticalStrokeIcon aria-hidden="true" />
            {t.swap}
          </Button>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div
            className="flex flex-col gap-2 rounded-lg border border-line p-5"
            style={fg && bg ? { color: state.fg, backgroundColor: state.bg } : undefined}
          >
            <p className="text-h2 font-semibold" aria-live="polite">
              {ratio !== null ? t.ratio(formatRatio(ratio)) : "–"}
            </p>
            <p className="text-body">{t.sample}</p>
          </div>
          {ratio !== null && (
            <ul className="flex flex-wrap gap-2">
              {CHECKS.map(({ key, min }) => {
                const pass = ratio >= min;
                return (
                  <li key={key}>
                    <Badge variant={pass ? "success" : "danger"}>
                      {pass ? t.pass : t.fail} · {t.checks[key]}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
          {ratio !== null && ratio < 4.5 && (
            <div>
              {suggestion ? (
                <Button variant="secondary" size="sm" onClick={() => setState((s) => ({ ...s, fg: suggestion.hex }))}>
                  <span aria-hidden="true" className="size-3.5 rounded-full border border-line" style={{ backgroundColor: suggestion.hex }} />
                  {t.suggest(suggestion.name, formatRatio(contrast(suggestion.rgb, bg!)))}
                </Button>
              ) : (
                <p className="text-small text-fg-muted">{t.noSuggestion}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </ToolFrame>
  );
}
