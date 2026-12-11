"use client";

import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { parseHex, toHex } from "@/lib/tools/color";

/** A hex field with a native color picker as its swatch; typing and picking keep each other in sync. */
export function ColorField({
  label,
  pickerLabel,
  error,
  value,
  onChange,
}: {
  label: string;
  pickerLabel: string;
  error: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const color = parseHex(value);
  return (
    <Field invalid={!color}>
      <FieldLabel>{label}</FieldLabel>
      <div className="flex gap-2">
        <FieldControl>
          <Input value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} autoComplete="off" className="font-mono uppercase" />
        </FieldControl>
        <input
          type="color"
          aria-label={pickerLabel}
          value={color ? toHex(color).toLowerCase() : "#000000"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="size-9 shrink-0 cursor-pointer rounded-md border border-line bg-bg p-1"
        />
      </div>
      {!color && <FieldMessage>{error}</FieldMessage>}
    </Field>
  );
}
