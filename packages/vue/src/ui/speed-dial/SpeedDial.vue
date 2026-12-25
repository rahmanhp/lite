<script setup lang="ts">
import { PlusStrokeIcon } from "@liteds/icons-vue";
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from "reka-ui";
import { type ButtonHTMLAttributes, computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import type { SpeedDialAction } from "./speed-dial";

/**
 * One round button that opens a few ways to start something. Place it in a corner with `class`
 * (`fixed right-4 bottom-4`). It is a menu, so the arrow keys and Escape work.
 */

defineOptions({ inheritAttrs: false });
/** Passed on as they are. */
interface Inherited {
  /** Names the button, such as "Create". */
  "aria-label": string;
}
interface Props extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "aria-label">, /* @vue-ignore */ Inherited {
  class?: HTMLAttributes["class"];
  actions: readonly SpeedDialAction[];
  /** The icon of the button; it turns by 45 degrees while the actions are open. */
  icon?: string;
  side?: "top" | "bottom" | "left" | "right";
  open?: boolean;
  "onUpdate:open"?: (open: boolean) => void;
}
const { class: className, actions, icon, side = "top", open = undefined, "onUpdate:open": onOpenChange } = defineProps<Props>();

const row = computed(() => side === "left" || side === "right");
</script>

<template>
  <DropdownMenuRoot :modal="false" :open="open" @update:open="onOpenChange">
    <DropdownMenuTrigger as-child>
      <button
        type="button"
        data-slot="speed-dial"
        :class="
          cn(
            'inline-flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6 [&_svg]:transition-transform [&_svg]:duration-(--duration-spring-snappy) [&_svg]:ease-spring-snappy data-[state=open]:[&_svg]:rotate-45',
            className,
          )
        "
        v-bind="$attrs"
      >
        <slot name="icon">
          <template v-if="icon">{{ icon }}</template>
          <PlusStrokeIcon v-else aria-hidden="true" />
        </slot>
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        :side="side"
        :align="row ? 'center' : 'end'"
        :align-offset="row ? 0 : 6"
        :side-offset="12"
        loop
        :class="
          cn(
            'group z-50 flex gap-2.5 outline-none data-[state=closed]:animate-fade-out',
            row ? 'items-center' : 'flex-col items-end',
            // The first action is always the one next to the button.
            side === 'top' && 'flex-col-reverse',
            side === 'left' && 'flex-row-reverse',
          )
        "
      >
        <DropdownMenuItem
          v-for="(action, i) in actions"
          :key="action.label"
          :disabled="action.disabled"
          @select="action.onSelect"
          :style="{ animationDelay: `${i * 35}ms` }"
          class="group/action flex animate-spring-in cursor-pointer items-center gap-2.5 outline-none [animation-fill-mode:backwards] data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
        >
          <span
            :class="
              cn(
                'rounded-md border border-line bg-bg px-2.5 py-1 text-caption font-medium whitespace-nowrap text-fg shadow-sm',
                row && 'sr-only',
              )
            "
          >
            {{ action.label }}
          </span>
          <span
            aria-hidden="true"
            class="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-md outline-offset-2 transition-colors group-data-[highlighted]/action:bg-muted group-data-[highlighted]/action:outline-2 group-data-[highlighted]/action:outline-ring [&_svg]:size-5"
          >
            <RenderNode :node="action.icon" />
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
