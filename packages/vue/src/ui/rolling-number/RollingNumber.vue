<script setup lang="ts">
import { computed, type HTMLAttributes, shallowRef, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { DIGITS, places } from "./rolling-number";

/**
 * A number whose digits roll to the new value when it changes. Screen readers get the number as plain text. Its size and
 * color come from the text around it.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "prefix"> {
  class?: HTMLAttributes["class"];
  prefix?: string;
  value: number;
  /** How the number is written: `{ style: "currency", currency: "USD" }`, `{ notation: "compact" }`… */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  suffix?: string;
}
const { class: className, prefix = "", value, format, locale = "en-US", suffix = "" } = defineProps<Props>();

const text = computed(() => `${prefix}${new Intl.NumberFormat(locale, format).format(value)}${suffix}`);
const chars = computed(() => Array.from(text.value));

// A row that also changes places is taken out of the page and put back, which would end the roll before it starts. So the
// digits turn just after that, from where the browser last drew them.
const root = useTemplateRef("root");
const turned = shallowRef(places(chars.value));
watch(
  chars,
  (next) => {
    root.value?.getBoundingClientRect();
    turned.value = places(next);
  },
  { flush: "post" },
);
</script>

<template>
  <span ref="root" data-slot="rolling-number" :class="cn('inline-flex tabular-nums', className)">
    <span class="sr-only">{{ text }}</span>
    <!-- Keys count from the end, so the ones stay the ones when the number gets longer. -->
    <template v-for="(char, i) in chars" :key="DIGITS.includes(char) ? chars.length - i : `${chars.length - i}-${char}`">
      <span v-if="!DIGITS.includes(char)" aria-hidden="true" class="animate-fade-in whitespace-pre">{{ char }}</span>
      <span v-else aria-hidden="true" class="relative inline-block animate-fade-in overflow-hidden [overflow-clip-margin:0.1em]">
        <span class="invisible">{{ char }}</span>
        <span
          class="absolute inset-x-0 top-0 flex flex-col transition-transform duration-(--duration-slowest) ease-out"
          :style="{ transform: `translateY(${(turned[chars.length - i] ?? DIGITS.indexOf(char)) * -10}%)`, transitionDelay: `${Math.min(chars.length - i, 6) * 20}ms` }"
        >
          <span v-for="d in DIGITS" :key="d">{{ d }}</span>
        </span>
      </span>
    </template>
  </span>
</template>
