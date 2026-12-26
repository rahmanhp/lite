<script setup lang="ts">
import { ChatCircleStrokeIcon, LinkStrokeIcon, TextBoldStrokeIcon, TextItalicStrokeIcon } from "@liteds/icons-vue";
import { ref, shallowRef } from "vue";
import { FloatingToolbar, FloatingToolbarButton, FloatingToolbarSeparator } from "@/components/ui/floating-toolbar";
import { fill } from "@/components/ui/input-utils";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";

const t = c.toolbar;
const text = ref("");
const on = shallowRef<string[]>([]);
const toggle = (name: string) => (on.value = on.value.includes(name) ? on.value.filter((one) => one !== name) : [...on.value, name]);
</script>

<template>
  <div class="flex w-full max-w-140 flex-col gap-4 text-left">
    <FloatingToolbar @selection-change="text = $event">
      <template #toolbar
        ><FloatingToolbarButton :aria-label="t.bold" :pressed="on.includes('bold')" @click="toggle('bold')">
          <TextBoldStrokeIcon aria-hidden="true" />
        </FloatingToolbarButton>
        <FloatingToolbarButton :aria-label="t.italic" :pressed="on.includes('italic')" @click="toggle('italic')">
          <TextItalicStrokeIcon aria-hidden="true" />
        </FloatingToolbarButton>
        <FloatingToolbarButton :aria-label="t.link">
          <LinkStrokeIcon aria-hidden="true" />
        </FloatingToolbarButton>
        <FloatingToolbarSeparator />
        <FloatingToolbarButton> <ChatCircleStrokeIcon aria-hidden="true" />{{ t.comment }}</FloatingToolbarButton></template
      >
      <p
        role="textbox"
        :aria-label="c.progress.title"
        aria-readonly="true"
        aria-multiline="true"
        :tabindex="0"
        :class="
          cn(
            'rounded-lg border border-line bg-bg p-5 text-body text-fg',
            on.includes('bold') && 'font-medium',
            on.includes('italic') && 'italic',
          )
        "
      >
        {{ t.text }}
      </p>
    </FloatingToolbar>
    <p class="truncate text-small text-fg-muted">{{ text ? fill(t.selected, { text }) : t.none }}</p>
  </div>
</template>
