<script lang="ts">
  import { gigabytes } from "./live-navigation";
  import { Button } from "@/components/ui/button";
  import { UsageMeter } from "@/components/ui/usage-meter";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let { kind = "states" }: { kind?: "states" | "parts" } = $props();

  const u = c.usage;
</script>

{#if kind === "parts"}
  <UsageMeter class="max-w-100" label={u.storage} used={48} limit={100} format={gigabytes} parts={u.parts} />
{:else}
  <div class="flex w-full max-w-100 flex-col gap-8">
    <UsageMeter label={u.messages} used={1240} limit={5000} note={u.note} />
    <UsageMeter label={u.storage} used={88} limit={100} format={gigabytes} />
    <UsageMeter label={u.seats} used={5} limit={5}>
      {#snippet action()}
        <Button size="sm" variant="secondary">
          {u.upgrade}
        </Button>
      {/snippet}
    </UsageMeter>
  </div>
{/if}
