<script lang="ts">
  import PreviewRow from "./PreviewRow.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import { MagnifyingStrokeIcon } from "@liteds/icons-svelte";
  import { Checkbox } from "@/components/ui/checkbox";
  import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
  import { Switch } from "@/components/ui/switch";
  import { Textarea } from "@/components/ui/textarea";
  import { preview as copy } from "@/content/preview";

  const SIZES = ["sm", "md", "lg"] as const;

  const TEXT = { sm: "text-caption", md: "text-small", lg: "text-body" } as const;

  const s = copy.sections;

  /** Wave 2 (C2 Forms): Label, Field, Input, Textarea, Checkbox, Radio Group, Switch. */
</script>

<PreviewSection id="label" title={s.label.title}>
  <PreviewRow label={s.label.types.default}>
    <Label>
      {s.label.text}
    </Label>
  </PreviewRow>
  <PreviewRow label={s.label.types.required}>
    <Label required>
      {s.label.text}
    </Label>
  </PreviewRow>
  <PreviewRow label={s.label.types.optional}>
    <Label hint={s.label.optional}>
      {s.label.text}
    </Label>
  </PreviewRow>
</PreviewSection>
<PreviewSection id="field" title={s.field.title}>
  <div class="grid gap-6 md:grid-cols-3">
    {#each ["default", "error", "disabled"] as const as state (state)}
      <Field invalid={state === "error"} disabled={state === "disabled"} class="max-w-70">
        <FieldLabel>
          {s.field.label}
        </FieldLabel>
        <FieldControl>
          {#snippet child({ props })}<Input {...props} size="sm" type="email" placeholder={s.field.placeholder} />{/snippet}
        </FieldControl>
        <FieldMessage>
          {state === "error" ? s.field.error : s.field.help}
        </FieldMessage>
      </Field>
    {/each}
  </div>
</PreviewSection>
<PreviewSection id="input" title={s.input.title}>
  {#each SIZES as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      <Input {size} aria-label={s.input.label} placeholder={s.input.placeholder} class="w-60" />
    </PreviewRow>
  {/each}
  <PreviewRow label={s.input.withIcon}>
    <Input type="search" aria-label={s.input.label} placeholder={s.input.label} class="w-60">
      {#snippet leadingIcon()}
        <MagnifyingStrokeIcon />
      {/snippet}
    </Input>
  </PreviewRow>
  <PreviewRow label={s.input.states.error}>
    <Input aria-label={s.input.label} aria-invalid defaultValue={s.input.placeholder} class="w-60" />
  </PreviewRow>
  <PreviewRow label={copy.states.disabled}>
    <Input aria-label={s.input.label} placeholder={s.input.placeholder} disabled class="w-60" />
  </PreviewRow>
</PreviewSection>
<PreviewSection id="textarea" title={s.textarea.title}>
  {#each [3, 5] as const as rows (rows)}
    <PreviewRow label={s.textarea.rows[rows]}>
      <Textarea {rows} aria-label={s.textarea.label} placeholder={s.textarea.placeholder} class="w-70" />
    </PreviewRow>
  {/each}
  <PreviewRow label={copy.states.disabled}>
    <Textarea aria-label={s.textarea.label} placeholder={s.textarea.placeholder} disabled class="w-70" />
  </PreviewRow>
</PreviewSection>
<PreviewSection id="checkbox" title={s.checkbox.title}>
  {#each SIZES as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      {#each ["off", "on", "mixed"] as const as state (state)}
        {@const id = `checkbox-${size}-${state}`}
        <div class="flex items-center gap-2">
          <Checkbox {id} {size} defaultChecked={state === "on" ? true : state === "mixed" ? "indeterminate" : false} />
          <Label for={id} class={`font-regular ${TEXT[size]}`}>
            {s.checkbox.states[state]}
          </Label>
        </div>
      {/each}
      <div class="flex items-center gap-2">
        <Checkbox id={`checkbox-${size}-disabled`} {size} disabled />
        <Label for={`checkbox-${size}-disabled`} class={`font-regular ${TEXT[size]}`}>
          {copy.states.disabled}
        </Label>
      </div>
    </PreviewRow>
  {/each}
</PreviewSection>
<PreviewSection id="radio-group" title={s.radioGroup.title}>
  {#each SIZES as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      <RadioGroup defaultValue="monthly" aria-label={s.radioGroup.label} class="flex flex-wrap gap-4">
        {#each ["monthly", "yearly"] as const as option (option)}
          {@const id = `radio-${size}-${option}`}
          <div class="flex items-center gap-2">
            <RadioGroupItem {id} value={option} {size} />
            <Label for={id} class={`font-regular ${TEXT[size]}`}>
              {s.radioGroup.options[option]}
            </Label>
          </div>
        {/each}
        <div class="flex items-center gap-2">
          <RadioGroupItem id={`radio-${size}-disabled`} value="disabled" {size} disabled />
          <Label for={`radio-${size}-disabled`} class={`font-regular ${TEXT[size]}`}>
            {copy.states.disabled}
          </Label>
        </div>
      </RadioGroup>
    </PreviewRow>
  {/each}
</PreviewSection>
<PreviewSection id="switch" title={s.switch.title}>
  {#each ["sm", "md"] as const as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      {#each ["off", "on"] as const as state (state)}
        {@const id = `switch-${size}-${state}`}
        <div class="flex items-center gap-2">
          <Switch {id} {size} defaultChecked={state === "on"} />
          <Label for={id} class={`font-regular ${TEXT[size]}`}>
            {s.switch.label}
          </Label>
        </div>
      {/each}
      <div class="flex items-center gap-2">
        <Switch id={`switch-${size}-disabled`} {size} disabled />
        <Label for={`switch-${size}-disabled`} class={`font-regular ${TEXT[size]}`}>
          {copy.states.disabled}
        </Label>
      </div>
    </PreviewRow>
  {/each}
</PreviewSection>
