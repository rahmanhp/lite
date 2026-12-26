<script lang="ts">
  import { untrack } from "svelte";
  import { Calendar } from "@/components/ui/calendar";

  /** A working Calendar for docs pages, one day or a range, on a fixed month so the page never shifts. */
  let { mode = "single", month }: { mode?: "single" | "range"; month: string } = $props();

  const start = $derived(new Date(`${month}T00:00:00`));
  let day = $state.raw<Date | undefined>(untrack(() => new Date(start.getFullYear(), start.getMonth(), 12)));
  let range = $state.raw<{ from: Date | undefined; to?: Date } | undefined>(
    untrack(() => ({
      from: new Date(start.getFullYear(), start.getMonth(), 9),
      to: new Date(start.getFullYear(), start.getMonth(), 13),
    })),
  );
  const className = "rounded-lg border border-line bg-bg p-3";
</script>

{#if mode === "range"}
  <Calendar mode="range" bind:value={range} defaultMonth={start} class={className} />
{:else}
  <Calendar mode="single" bind:value={day} defaultMonth={start} class={className} />
{/if}
