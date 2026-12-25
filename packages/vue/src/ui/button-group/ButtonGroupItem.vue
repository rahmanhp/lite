<script setup lang="ts">
import { type ButtonHTMLAttributes, type HTMLAttributes, inject, ref } from "vue";
import { cn } from "@/lib/cn";
import { buttonGroupItemVariants, SizeContext } from "./button-group";

interface Props extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "type"> {
  type?: "button" | "submit" | "reset";
  class?: HTMLAttributes["class"];
}
const { type = "button", class: className } = defineProps<Props>();

const size = inject(SizeContext, ref("md"));
</script>

<template>
  <button data-slot="button-group-item" :type="type" :class="cn(buttonGroupItemVariants({ size }), className)">
    <slot />
  </button>
</template>
