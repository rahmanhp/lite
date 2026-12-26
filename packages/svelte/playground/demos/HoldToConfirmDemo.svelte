<script lang="ts">
  import { TrashStrokeIcon } from "@liteds/icons-svelte";
  import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let { tone = "danger" }: { tone?: "danger" | "primary" } = $props();

  let done = $state(false);
  const danger = $derived(tone === "danger");
</script>

{#snippet icon()}
  <TrashStrokeIcon aria-hidden="true" />
{/snippet}

<div class="flex flex-col items-center gap-3">
  <HoldToConfirm {tone} icon={danger ? icon : undefined} onConfirm={() => (done = true)}>
    {danger ? c.hold.delete : c.hold.publish}
  </HoldToConfirm>
  {#if danger}
    <p class="text-small text-fg-muted">{done ? c.hold.deleted : c.hold.kept}</p>
  {/if}
</div>
