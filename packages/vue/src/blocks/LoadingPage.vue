<script setup lang="ts">
import { Skeleton } from "@/components/ui/skeleton";

/** Example content: replace it with your own. */
const content = { status: "Loading your projects" } as const;

/** The shape of the page while it loads, so nothing jumps when the content arrives. Screen readers hear one line. */
</script>

<template>
  <div class="w-full @container">
    <div aria-busy="true" class="flex min-h-100 overflow-hidden rounded-lg border border-line bg-bg">
      <p role="status" class="sr-only">{{ content.status }}</p>
      <div class="hidden w-50 shrink-0 flex-col gap-4 border-r border-line bg-surface p-4 @sm:flex">
        <Skeleton class="h-6 w-24" />
        <div v-for="width in ['w-28', 'w-20', 'w-32', 'w-24']" :key="width" class="flex items-center gap-2.5">
          <Skeleton class="size-4.5" />
          <Skeleton :class="`h-3 ${width}`" />
        </div>
      </div>
      <div class="flex min-w-0 flex-1 flex-col gap-6 p-4 @sm:p-6">
        <div class="flex items-center justify-between gap-4">
          <div class="flex flex-1 flex-col gap-2">
            <Skeleton class="h-6 w-2/5" />
            <Skeleton class="h-3 w-3/5" />
          </div>
          <Skeleton class="h-9 w-24 rounded-md" />
        </div>
        <div class="grid grid-cols-2 gap-3 @sm:grid-cols-3">
          <Skeleton class="h-24 rounded-lg" />
          <Skeleton class="h-24 rounded-lg" />
          <Skeleton class="hidden h-24 rounded-lg @sm:block" />
        </div>
        <div class="flex flex-col gap-4">
          <div v-for="width in ['w-1/2', 'w-2/3', 'w-2/5']" :key="width" class="flex items-center gap-3">
            <Skeleton class="size-8 rounded-full" />
            <div class="flex flex-1 flex-col gap-2">
              <Skeleton :class="`h-3 ${width}`" />
              <Skeleton class="h-3 w-1/4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
