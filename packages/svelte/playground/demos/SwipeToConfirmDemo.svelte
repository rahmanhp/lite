<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";
  import { navigationDemo as c } from "@/content/navigation-demo";
  import { cn } from "@/lib/cn";

  let { disabled = false }: { disabled?: boolean } = $props();

  let round = $state(0);
  let paid = $state(false);
</script>

{#if disabled}
  <SwipeToConfirm label={c.swipe.disabled} disabled onConfirm={() => undefined} />
{:else}
  <div class="flex w-full flex-col items-center gap-4">
    {#key round}
      <SwipeToConfirm
        label={c.swipe.label}
        onConfirm={() => new Promise<void>((resolve) => setTimeout(resolve, 1200)).then(() => (paid = true))}
      />
    {/key}
    <Button
      variant="ghost"
      size="sm"
      class={cn(!paid && "invisible")}
      onclick={() => {
        round = round + 1;
        paid = false;
      }}
    >
      {c.again}
    </Button>
  </div>
{/if}
