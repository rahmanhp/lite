<script setup lang="ts">
import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-vue";
import {
  DropdownMenuContent,
  DropdownMenuItemIndicator,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "reka-ui";
import { type ButtonHTMLAttributes, computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuItemDisabled, menuPanel } from "../overlay-styles";
import { LABELS, type Model } from "./model-picker";

/**
 * Figma `Web / Model Picker`: a 32px ghost trigger with the model in use, and a 280px menu where each option has a
 * name and a line on what it is good at. A single choice list: arrows move, Enter chooses, Escape closes.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  models: Model[];
  /** Id of the model in use. */
  modelValue: string;
  "onUpdate:modelValue"?: (id: string) => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, models, modelValue: value, "onUpdate:modelValue": onValueChange, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const current = computed(() => models.find((model) => model.id === value));
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child>
      <button
        type="button"
        data-slot="model-picker"
        :aria-label="current ? `${l.model}, ${current.name}` : l.model"
        :class="
          cn(
            'inline-flex h-8 min-w-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-small font-medium text-fg transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-muted',
            className,
          )
        "
        v-bind="$attrs"
      >
        <span class="truncate">{{ current?.name ?? l.model }}</span>
        <ChevronDownStrokeIcon aria-hidden="true" class="size-3.5 shrink-0 text-fg-muted" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        data-slot="model-picker-menu"
        align="start"
        :side-offset="8"
        :collision-padding="16"
        :class="cn(menuPanel, 'w-70 rounded-lg p-2')"
      >
        <DropdownMenuRadioGroup :model-value="value" @update:model-value="onValueChange?.($event as string)" :aria-label="l.model">
          <DropdownMenuRadioItem
            v-for="model in models"
            :key="model.id"
            :value="model.id"
            :disabled="model.disabled"
            :text-value="model.name"
            :class="
              cn(
                'mb-0.5 flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 outline-none select-none last:mb-0 data-[highlighted]:bg-muted data-[state=checked]:bg-muted',
                menuItemDisabled,
              )
            "
          >
            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="text-small font-medium text-fg">{{ model.name }}</span>
              <span v-if="model.description" class="text-caption text-fg-muted">{{ model.description }}</span>
            </span>
            <DropdownMenuItemIndicator>
              <CheckStrokeIcon aria-hidden="true" class="size-4 text-link" />
            </DropdownMenuItemIndicator>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
