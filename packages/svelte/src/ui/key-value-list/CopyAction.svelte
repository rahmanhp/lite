<script lang="ts">
  import { CheckStrokeIcon, CopyStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { fieldAction } from "../input-utils";

  /** A small button that copies a text and shows a check for two seconds. */
  let { text, label, done, class: className }: { text: string; label: string; done: string; class?: string } = $props();

  let copied = $state(false);
  $effect(() => {
    if (!copied) return;
    const timer = setTimeout(() => (copied = false), 2000);
    return () => clearTimeout(timer);
  });
</script>

<button
  type="button"
  aria-label={label}
  onclick={() =>
    // A refused clipboard says nothing, rather than a false "Copied".
    navigator.clipboard?.writeText(text).then(
      () => (copied = true),
      () => undefined,
    )}
  class={cn(fieldAction, className)}
>
  {#if copied}
    <CheckStrokeIcon aria-hidden="true" class="animate-spring-in text-success" />
  {:else}
    <CopyStrokeIcon aria-hidden="true" />
  {/if}
</button>
<span role="status" class="sr-only">{copied ? done : ""}</span>
