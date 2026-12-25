<script setup lang="ts">
import { CloudWarningStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/code-block";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Spinner } from "@/components/ui/spinner";

/** Example content: replace it with your own. */
const content = {
  title: "We could not load your projects",
  text: "The server took too long to answer. Your work is safe.",
  retry: "Try again",
  retrying: "Trying again…",
  failed: "Still no answer. Wait a minute, then try again.",
  details: "Details for support",
  code: "Request 8f2a-41c7, timed out after 30s, 25 Dec 2026 09:41",
  copy: "Copy details",
  copied: "Copied",
} as const;

/** When a section fails to load: what happened in plain words, a retry that shows it is working, and details to share. */

const status = ref<"error" | "retrying" | "failed">("error");
const retrying = computed(() => status.value === "retrying");
// The example waits, then fails again. Load your data here instead.
watchPostEffect((onCleanup) => {
  if (!retrying.value) return;
  const timer = setTimeout(() => (status.value = "failed"), 1500);
  onCleanup(() => clearTimeout(timer));
});
</script>

<template>
  <Card class="w-full max-w-120 items-center gap-4 p-8 text-center">
    <span class="flex size-12 items-center justify-center rounded-lg bg-danger-subtle text-danger">
      <CloudWarningStrokeIcon aria-hidden="true" class="size-6" />
    </span>
    <div class="flex flex-col gap-1">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.text }}</p>
    </div>
    <Button :aria-disabled="retrying || undefined" @click="status = 'retrying'">
      <Spinner v-if="retrying" :size="16" aria-hidden="true" class="text-current" />{{
        retrying ? content.retrying : content.retry
      }}</Button
    >
    <p role="status" class="text-caption text-fg-muted empty:hidden">{{ status === "failed" ? content.failed : null }}</p>
    <Collapsible class="w-full items-center border-t border-line pt-4">
      <CollapsibleTrigger class="font-medium text-fg-muted">{{ content.details }}</CollapsibleTrigger>
      <CollapsibleContent class="w-full">
        <div class="flex items-center gap-2 rounded-md bg-surface py-1 pr-1 pl-3">
          <code class="min-w-0 flex-1 text-left text-code wrap-anywhere text-fg-muted">{{ content.code }}</code>
          <CopyButton :text="content.code" :label="content.copy" :copied-label="content.copied" />
        </div>
      </CollapsibleContent>
    </Collapsible>
  </Card>
</template>
