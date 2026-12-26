<script lang="ts">
  import { DIAL_ICONS } from "./live-navigation";
  import Status from "./Status.svelte";
  import { fill } from "@/components/ui/input-utils";
  import { SpeedDial } from "@/components/ui/speed-dial";
  import { navigationDemo as c } from "@/content/navigation-demo";
  import { cn } from "@/lib/cn";

  let { side = "top" }: { side?: "top" | "left" } = $props();

  let last = $state("");
</script>

{#snippet icon(Icon: any)}
  <Icon />
{/snippet}

<div class={cn("flex w-full max-w-80 flex-col items-end gap-4", side === "top" ? "min-h-60 justify-end" : "")}>
  <SpeedDial
    aria-label={c.speedDial.label}
    {side}
    actions={c.speedDial.actions.map((label, i) => {
      const Icon = DIAL_ICONS[i];
      return { label, icon: [icon, Icon] as const, onSelect: () => (last = label) };
    })}
  />
  <div class="min-h-5 self-center">
    <Status>
      {#if last}
        {fill(c.speedDial.last, { name: last })}
      {/if}
    </Status>
  </div>
</div>
