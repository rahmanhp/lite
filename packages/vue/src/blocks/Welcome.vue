<script setup lang="ts">
import { SparkleStrokeIcon } from "@liteds/icons-vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Example content: replace it with your own. */
const content = {
  title: "Welcome to Lite, Rahman",
  lead: "Set up your workspace in three short steps. You can change everything later.",
  skip: "Skip for now",
  start: "Get started",
} as const;

/** The first screen after sign-up: one sentence about what comes next, and a way to skip it. */
</script>

<template>
  <Card class="w-full max-w-120 items-center gap-5 p-8 text-center">
    <span class="flex size-12 items-center justify-center rounded-lg bg-muted text-link">
      <SparkleStrokeIcon aria-hidden="true" class="size-6" />
    </span>
    <div class="flex flex-col gap-2">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <p class="text-body text-fg-muted">{{ content.lead }}</p>
    </div>
    <div class="flex flex-wrap justify-center gap-3">
      <Button variant="ghost">{{ content.skip }}</Button>
      <Button>{{ content.start }}</Button>
    </div>
  </Card>
</template>
