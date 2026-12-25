<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { BODY, SCREEN } from "./device-mock";

/** A drawn phone, tablet, laptop or browser around a picture or a small demo. It takes the width you give it. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  device?: "phone" | "tablet" | "laptop" | "browser";
  /** The address in the bar of the browser. */
  url?: string;
}
const { class: className, device = "phone", url } = defineProps<Props>();

const phone = computed(() => device === "phone");
</script>

<template>
  <div
    v-if="device === 'browser'"
    data-slot="device-mock"
    :data-device="device"
    :class="cn('flex w-full max-w-160 flex-col overflow-hidden rounded-lg border border-line bg-bg shadow-lg', className)"
  >
    <div class="flex h-9 shrink-0 items-center gap-3 border-b border-line bg-surface px-3">
      <span aria-hidden="true" class="flex gap-1.5">
        <span v-for="i in [0, 1, 2]" :key="i" class="size-2.5 rounded-full bg-line-strong"></span>
      </span>
      <span
        v-if="url || $slots.url"
        class="mx-auto max-w-3/5 min-w-0 truncate rounded-sm bg-muted px-3 text-caption leading-5 text-fg-muted"
      >
        <slot name="url">{{ url }}</slot>
      </span>
      <span v-if="url || $slots.url" class="w-10.5"></span>
    </div>
    <div class="relative aspect-[16/10] overflow-hidden">
      <slot />
    </div>
  </div>
  <div v-else-if="device === 'laptop'" data-slot="device-mock" :data-device="device" :class="cn('w-full max-w-160', className)">
    <div :class="cn('mx-[8%] aspect-[16/10] rounded-t-[3%_5%] p-[1.6%]', BODY)">
      <div :class="cn(SCREEN, 'rounded-[1%]')">
        <slot />
      </div>
    </div>
    <div
      aria-hidden="true"
      class="relative aspect-[60/1.4] rounded-t-sm rounded-b-[2%_100%] bg-linear-to-b from-(--liteds-neutral-300) to-(--liteds-neutral-500) shadow-md"
    >
      <span class="absolute inset-x-[43%] top-0 h-2/5 rounded-b-sm bg-(--liteds-neutral-500)"></span>
    </div>
  </div>
  <div v-else data-slot="device-mock" :data-device="device" :class="cn('w-full', phone ? 'max-w-64' : 'max-w-96', className)">
    <!-- In a box of its own, because a padding in % counts from the box around it. -->
    <div :class="cn(phone ? 'aspect-[9/19] rounded-[16%/7.6%] p-[3.5%]' : 'aspect-[3/4] rounded-[7%/5.25%] p-[4%]', BODY)">
      <div :class="cn(SCREEN, phone ? 'rounded-[13.5%/6.1%]' : 'rounded-[3.6%/2.7%]')">
        <slot />
        <span
          v-if="phone"
          aria-hidden="true"
          class="absolute top-[1.6%] left-1/2 aspect-[3.4/1] w-[30%] -translate-x-1/2 rounded-full bg-(--liteds-neutral-950)"
        ></span>
      </div>
    </div>
  </div>
</template>
