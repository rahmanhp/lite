<script lang="ts">
  import { useRun } from "./live-agents";
  import RunButton from "./RunButton.svelte";
  import Stack from "./Stack.svelte";
  import { untrack } from "svelte";
  import { type GeneratedImage, ImageGeneration } from "@/components/ui/image-generation";
  import { agentDemo as c } from "@/content/agent-demo";

  /** `state` shows one still moment; without it, Run plays the whole way. */
  let { state: now }: { state?: "creating" | "error" } = $props();

  const { items, prompt } = c.images;
  let chosen = $state<string>();
  const run = useRun(26, 26, 200);
  let failed = $state(untrack(() => now === "error"));
  const images = $derived(
    items.map((image, i): GeneratedImage => {
      // Each image starts a little after the one before it.
      const progress = Math.min(100, Math.max(0, (run.step - 2 - i * 2) * 6));
      if (progress >= 100 || !run.running) return { ...image, status: "done" };
      return { ...image, status: progress > 0 ? "creating" : "waiting", progress, src: progress > 20 ? image.src : undefined };
    }),
  );
</script>

{#if now}
  {@const images: GeneratedImage[] = [
      now === "creating" ? { ...items[0], status: "creating", progress: 45 } : { ...items[0], status: failed ? "error" : "done" },
      now === "creating" ? { ...items[1], status: "waiting", src: undefined } : items[1],
    ]}
  <ImageGeneration class="max-w-100" {images} onRetry={() => (failed = false)} />
{:else}
  <Stack class="max-w-100">
    <ImageGeneration {images} {prompt} value={chosen} onValueChange={(next) => (chosen = next)} onDownload={() => undefined} />
    <RunButton {run} again />
  </Stack>
{/if}
