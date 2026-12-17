import { MagnifyingStrokeIcon } from "@liteds/icons-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

const SIZES = ["sm", "md", "lg"] as const;
const TEXT = { sm: "text-caption", md: "text-small", lg: "text-body" } as const;
const s = copy.sections;

/** Wave 2 (C2 Forms): Label, Field, Input, Textarea, Checkbox, Radio Group, Switch. */
export function FormsPreview() {
  return (
    <>
      <PreviewSection id="label" title={s.label.title}>
        <PreviewRow label={s.label.types.default}>
          <Label>{s.label.text}</Label>
        </PreviewRow>
        <PreviewRow label={s.label.types.required}>
          <Label required>{s.label.text}</Label>
        </PreviewRow>
        <PreviewRow label={s.label.types.optional}>
          <Label hint={s.label.optional}>{s.label.text}</Label>
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="field" title={s.field.title}>
        <div className="grid gap-6 md:grid-cols-3">
          {(["default", "error", "disabled"] as const).map((state) => (
            <Field key={state} invalid={state === "error"} disabled={state === "disabled"} className="max-w-70">
              <FieldLabel>{s.field.label}</FieldLabel>
              <FieldControl>
                <Input size="sm" type="email" placeholder={s.field.placeholder} />
              </FieldControl>
              <FieldMessage>{state === "error" ? s.field.error : s.field.help}</FieldMessage>
            </Field>
          ))}
        </div>
      </PreviewSection>

      <PreviewSection id="input" title={s.input.title}>
        {SIZES.map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            <Input size={size} aria-label={s.input.label} placeholder={s.input.placeholder} className="w-60" />
          </PreviewRow>
        ))}
        <PreviewRow label={s.input.withIcon}>
          <Input
            type="search"
            aria-label={s.input.label}
            placeholder={s.input.label}
            leadingIcon={<MagnifyingStrokeIcon />}
            className="w-60"
          />
        </PreviewRow>
        <PreviewRow label={s.input.states.error}>
          <Input aria-label={s.input.label} aria-invalid defaultValue={s.input.placeholder} className="w-60" />
        </PreviewRow>
        <PreviewRow label={copy.states.disabled}>
          <Input aria-label={s.input.label} placeholder={s.input.placeholder} disabled className="w-60" />
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="textarea" title={s.textarea.title}>
        {([3, 5] as const).map((rows) => (
          <PreviewRow key={rows} label={s.textarea.rows[rows]}>
            <Textarea rows={rows} aria-label={s.textarea.label} placeholder={s.textarea.placeholder} className="w-70" />
          </PreviewRow>
        ))}
        <PreviewRow label={copy.states.disabled}>
          <Textarea aria-label={s.textarea.label} placeholder={s.textarea.placeholder} disabled className="w-70" />
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="checkbox" title={s.checkbox.title}>
        {SIZES.map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            {(["off", "on", "mixed"] as const).map((state) => {
              const id = `checkbox-${size}-${state}`;
              return (
                <div key={state} className="flex items-center gap-2">
                  <Checkbox
                    id={id}
                    size={size}
                    defaultChecked={state === "on" ? true : state === "mixed" ? "indeterminate" : false}
                  />
                  <Label htmlFor={id} className={`font-regular ${TEXT[size]}`}>
                    {s.checkbox.states[state]}
                  </Label>
                </div>
              );
            })}
            <div className="flex items-center gap-2">
              <Checkbox id={`checkbox-${size}-disabled`} size={size} disabled />
              <Label htmlFor={`checkbox-${size}-disabled`} className={`font-regular ${TEXT[size]}`}>
                {copy.states.disabled}
              </Label>
            </div>
          </PreviewRow>
        ))}
      </PreviewSection>

      <PreviewSection id="radio-group" title={s.radioGroup.title}>
        {SIZES.map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            <RadioGroup defaultValue="monthly" aria-label={s.radioGroup.label} className="flex flex-wrap gap-4">
              {(["monthly", "yearly"] as const).map((option) => {
                const id = `radio-${size}-${option}`;
                return (
                  <div key={option} className="flex items-center gap-2">
                    <RadioGroupItem id={id} value={option} size={size} />
                    <Label htmlFor={id} className={`font-regular ${TEXT[size]}`}>
                      {s.radioGroup.options[option]}
                    </Label>
                  </div>
                );
              })}
              <div className="flex items-center gap-2">
                <RadioGroupItem id={`radio-${size}-disabled`} value="disabled" size={size} disabled />
                <Label htmlFor={`radio-${size}-disabled`} className={`font-regular ${TEXT[size]}`}>
                  {copy.states.disabled}
                </Label>
              </div>
            </RadioGroup>
          </PreviewRow>
        ))}
      </PreviewSection>

      <PreviewSection id="switch" title={s.switch.title}>
        {(["sm", "md"] as const).map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            {(["off", "on"] as const).map((state) => {
              const id = `switch-${size}-${state}`;
              return (
                <div key={state} className="flex items-center gap-2">
                  <Switch id={id} size={size} defaultChecked={state === "on"} />
                  <Label htmlFor={id} className={`font-regular ${TEXT[size]}`}>
                    {s.switch.label}
                  </Label>
                </div>
              );
            })}
            <div className="flex items-center gap-2">
              <Switch id={`switch-${size}-disabled`} size={size} disabled />
              <Label htmlFor={`switch-${size}-disabled`} className={`font-regular ${TEXT[size]}`}>
                {copy.states.disabled}
              </Label>
            </div>
          </PreviewRow>
        ))}
      </PreviewSection>
    </>
  );
}
