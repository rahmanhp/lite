<script lang="ts">
  import { ConfettiStrokeIcon } from "@liteds/icons-svelte";
  import { ConfettiButton } from "@/components/ui/confetti";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { wide = false }: { wide?: boolean } = $props();

  let done = $state(false);
</script>

{#if wide}
  <ConfettiButton variant="secondary" options={{ count: 180, spread: 130 }}>
    {c.buttons.rain}
  </ConfettiButton>
{:else}
  <div class="flex flex-col items-center gap-4">
    <ConfettiButton onclick={() => (done = true)}>
      <ConfettiStrokeIcon aria-hidden="true" />
      {c.buttons.confetti}
    </ConfettiButton>
    <p role="status" class="min-h-5 text-small text-fg-muted">
      {#if done}
        {c.buttons.done}
      {/if}
    </p>
  </div>
{/if}
