<script lang="ts">
  import { MINUTE } from "./live-navigation";
  import { BellStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Countdown } from "@/components/ui/countdown";
  import { navigationDemo as c } from "@/content/navigation-demo";
  import { cn } from "@/lib/cn";

  /** A launch 12 days from now, or a code that runs out in a minute. The moment is set in the browser. */
  let { code = false }: { code?: boolean } = $props();

  let to = $state<number | null>(null);
  let ended = $state(false);
  $effect(() => {
    const frame = requestAnimationFrame(() => (to = Date.now() + (code ? MINUTE : 12 * 24 * 60 * MINUTE + 7 * 60 * MINUTE)));
    return () => cancelAnimationFrame(frame);
  });
</script>

{#if !code}
  <Countdown to={to ?? 0} aria-label={c.countdown.launch} class={cn(to === null && "invisible")} />
{:else}
  <div class="flex flex-col items-center gap-3">
    <p class="text-small text-fg-muted">
      {#if ended}
        {c.countdown.ended}
      {:else}
        {c.countdown.code}
        {#if to !== null}
          <Countdown {to} variant="inline" units={["minutes", "seconds"]} onEnd={() => (ended = true)} class="font-medium text-fg" />
        {/if}
      {/if}
    </p>
    <Button
      variant="secondary"
      size="sm"
      onclick={() => {
        to = Date.now() + MINUTE;
        ended = false;
      }}
    >
      <BellStrokeIcon aria-hidden="true" />
      {c.countdown.again}
    </Button>
  </div>
{/if}
