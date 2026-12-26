<script setup lang="ts">
import { MagnifyingStrokeIcon } from "@liteds/icons-vue";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { preview as copy } from "@/content/preview";
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";

const SIZES = ["sm", "md", "lg"] as const;

const TEXT = { sm: "text-caption", md: "text-small", lg: "text-body" } as const;

const s = copy.sections;

/** Wave 2 (C2 Forms): Label, Field, Input, Textarea, Checkbox, Radio Group, Switch. */
</script>

<template>
  <PreviewSection id="label" :title="s.label.title">
    <PreviewRow :label="s.label.types.default">
      <Label>{{ s.label.text }}</Label>
    </PreviewRow>
    <PreviewRow :label="s.label.types.required">
      <Label required>{{ s.label.text }}</Label>
    </PreviewRow>
    <PreviewRow :label="s.label.types.optional">
      <Label :hint="s.label.optional">{{ s.label.text }}</Label>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="field" :title="s.field.title">
    <div class="grid gap-6 md:grid-cols-3">
      <Field
        v-for="state in ['default', 'error', 'disabled'] as const"
        :key="state"
        :invalid="state === 'error'"
        :disabled="state === 'disabled'"
        class="max-w-70"
      >
        <FieldLabel>{{ s.field.label }}</FieldLabel>
        <FieldControl>
          <Input size="sm" type="email" :placeholder="s.field.placeholder" />
        </FieldControl>
        <FieldMessage>{{ state === "error" ? s.field.error : s.field.help }}</FieldMessage>
      </Field>
    </div>
  </PreviewSection>
  <PreviewSection id="input" :title="s.input.title">
    <PreviewRow v-for="size in SIZES" :key="size" :label="copy.sizes[size]">
      <Input :size="size" :aria-label="s.input.label" :placeholder="s.input.placeholder" class="w-60" />
    </PreviewRow>
    <PreviewRow :label="s.input.withIcon">
      <Input type="search" :aria-label="s.input.label" :placeholder="s.input.label" class="w-60">
        <template #leadingIcon><MagnifyingStrokeIcon /></template>
      </Input>
    </PreviewRow>
    <PreviewRow :label="s.input.states.error">
      <Input :aria-label="s.input.label" aria-invalid="true" :default-value="s.input.placeholder" class="w-60" />
    </PreviewRow>
    <PreviewRow :label="copy.states.disabled">
      <Input :aria-label="s.input.label" :placeholder="s.input.placeholder" disabled class="w-60" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="textarea" :title="s.textarea.title">
    <PreviewRow v-for="rows in [3, 5] as const" :key="rows" :label="s.textarea.rows[rows]">
      <Textarea :rows="rows" :aria-label="s.textarea.label" :placeholder="s.textarea.placeholder" class="w-70" />
    </PreviewRow>
    <PreviewRow :label="copy.states.disabled">
      <Textarea :aria-label="s.textarea.label" :placeholder="s.textarea.placeholder" disabled class="w-70" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="checkbox" :title="s.checkbox.title">
    <PreviewRow v-for="size in SIZES" :key="size" :label="copy.sizes[size]">
      <div v-for="state in ['off', 'on', 'mixed'] as const" :key="state" class="flex items-center gap-2">
        <Checkbox
          :id="`checkbox-${size}-${state}`"
          :size="size"
          :default-value="state === 'on' ? true : state === 'mixed' ? 'indeterminate' : false"
        />
        <Label :for="`checkbox-${size}-${state}`" :class="`font-regular ${TEXT[size]}`">{{ s.checkbox.states[state] }}</Label>
      </div>
      <div class="flex items-center gap-2">
        <Checkbox :id="`checkbox-${size}-disabled`" :size="size" disabled />
        <Label :for="`checkbox-${size}-disabled`" :class="`font-regular ${TEXT[size]}`">{{ copy.states.disabled }}</Label>
      </div>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="radio-group" :title="s.radioGroup.title">
    <PreviewRow v-for="size in SIZES" :key="size" :label="copy.sizes[size]">
      <RadioGroup default-value="monthly" :aria-label="s.radioGroup.label" class="flex flex-wrap gap-4">
        <div v-for="option in ['monthly', 'yearly'] as const" :key="option" class="flex items-center gap-2">
          <RadioGroupItem :id="`radio-${size}-${option}`" :value="option" :size="size" />
          <Label :for="`radio-${size}-${option}`" :class="`font-regular ${TEXT[size]}`">{{ s.radioGroup.options[option] }}</Label>
        </div>
        <div class="flex items-center gap-2">
          <RadioGroupItem :id="`radio-${size}-disabled`" value="disabled" :size="size" disabled />
          <Label :for="`radio-${size}-disabled`" :class="`font-regular ${TEXT[size]}`">{{ copy.states.disabled }}</Label>
        </div>
      </RadioGroup>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="switch" :title="s.switch.title">
    <PreviewRow v-for="size in ['sm', 'md'] as const" :key="size" :label="copy.sizes[size]">
      <div v-for="state in ['off', 'on'] as const" :key="state" class="flex items-center gap-2">
        <Switch :id="`switch-${size}-${state}`" :size="size" :default-value="state === 'on'" />
        <Label :for="`switch-${size}-${state}`" :class="`font-regular ${TEXT[size]}`">{{ s.switch.label }}</Label>
      </div>
      <div class="flex items-center gap-2">
        <Switch :id="`switch-${size}-disabled`" :size="size" disabled />
        <Label :for="`switch-${size}-disabled`" :class="`font-regular ${TEXT[size]}`">{{ copy.states.disabled }}</Label>
      </div>
    </PreviewRow>
  </PreviewSection>
</template>
