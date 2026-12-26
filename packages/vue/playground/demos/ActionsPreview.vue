<script setup lang="ts">
import { ArrowRightStrokeIcon, HeartSolidIcon, HeartStrokeIcon, PlusStrokeIcon, StarStrokeIcon } from "@liteds/icons-vue";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
import { IconButton } from "@/components/ui/icon-button";
import { Link } from "@/components/ui/link";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { preview as copy } from "@/content/preview";
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";

const SIZES = ["sm", "md", "lg"] as const;

const s = copy.sections;

/** Wave 1 (C1 Actions): Button, Icon Button, Link, Toggle, Toggle Group, Button Group. */
</script>

<template>
  <PreviewSection id="button" :title="s.button.title">
    <PreviewRow v-for="variant in ['primary', 'secondary', 'ghost', 'danger'] as const" :key="variant" :label="s.button.variants[variant]">
      <Button v-for="size in SIZES" :key="size" :variant="variant" :size="size">{{ s.button.label }}</Button>
      <Button :variant="variant"> <PlusStrokeIcon />{{ s.button.withIcon }}</Button>
      <Button :variant="variant" disabled>{{ copy.states.disabled }}</Button>
    </PreviewRow>
    <PreviewRow label="asChild">
      <Button as-child variant="secondary">
        <a href="/">{{ s.button.asLink }}<ArrowRightStrokeIcon /> </a>
      </Button>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="icon-button" :title="s.iconButton.title">
    <PreviewRow v-for="variant in ['primary', 'secondary', 'ghost'] as const" :key="variant" :label="s.iconButton.variants[variant]">
      <IconButton v-for="size in SIZES" :key="size" :variant="variant" :size="size" :aria-label="s.iconButton.label">
        <StarStrokeIcon />
      </IconButton>
      <IconButton :variant="variant" :aria-label="s.iconButton.label" disabled>
        <StarStrokeIcon />
      </IconButton>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="link" :title="s.link.title">
    <PreviewRow v-for="tone in ['default', 'muted'] as const" :key="tone" :label="s.link.tones[tone]">
      <Link :tone="tone" as-child>
        <a href="/">{{ s.link.label }}</a>
      </Link>
      <Link :tone="tone" as-child>
        <a href="/">{{ s.link.label }}<ArrowRightStrokeIcon /> </a>
      </Link>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="toggle" :title="s.toggle.title">
    <PreviewRow v-for="size in SIZES" :key="size" :label="copy.sizes[size]">
      <Toggle :size="size"> <HeartStrokeIcon />{{ s.toggle.label }}</Toggle>
      <Toggle :size="size" :default-value="true"> <HeartSolidIcon />{{ s.toggle.label }}</Toggle>
      <Toggle :size="size" disabled> <HeartStrokeIcon />{{ copy.states.disabled }}</Toggle>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="toggle-group" :title="s.toggleGroup.title">
    <PreviewRow v-for="size in SIZES" :key="size" :label="copy.sizes[size]">
      <ToggleGroup type="single" :size="size" default-value="list" :aria-label="s.toggleGroup.label">
        <ToggleGroupItem v-for="value in ['list', 'board', 'calendar'] as const" :key="value" :value="value">{{
          s.toggleGroup.options[value]
        }}</ToggleGroupItem>
      </ToggleGroup>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="button-group" :title="s.buttonGroup.title">
    <PreviewRow v-for="size in SIZES" :key="size" :label="copy.sizes[size]">
      <ButtonGroup :size="size" :aria-label="s.buttonGroup.label">
        <ButtonGroupItem v-for="value in ['day', 'week', 'month'] as const" :key="value" :aria-pressed="value === 'week'">{{
          s.buttonGroup.options[value]
        }}</ButtonGroupItem>
      </ButtonGroup>
    </PreviewRow>
  </PreviewSection>
</template>
