<script lang="ts">
  import { onMount } from "svelte";
  import { cn } from "@/lib/cn";
  import type { GridColumn } from "./editable-grid";

  /** The field on top of the cell while it is edited. */
  let {
    column,
    value,
    onChange,
    onCommit,
  }: { column: GridColumn; value: string; onChange: (value: string) => void; onCommit: (value?: string) => void } = $props();

  let field = $state<HTMLInputElement | HTMLSelectElement | null>(null);
  onMount(() => field?.focus());
  const shared = $derived({
    "aria-label": column.header,
    value,
    onblur: () => onCommit(),
    class: cn(
      "absolute inset-0 size-full bg-bg px-3 text-small text-fg shadow-[inset_0_0_0_2px_var(--color-link)] outline-none",
      column.type === "number" && "text-right",
    ),
  });
</script>

{#if column.type === "select"}
  <select bind:this={field} {...shared} onchange={(event) => onCommit(event.currentTarget.value)}>
    {#if !column.options?.includes(value)}
      <option {value}>{value}</option>
    {/if}
    {#each column.options as option (option)}
      <option value={option}>{option}</option>
    {/each}
  </select>
{:else}
  <input
    bind:this={field}
    {...shared}
    type="text"
    inputmode={column.type === "number" ? "decimal" : undefined}
    oninput={(event) => onChange(event.currentTarget.value)}
  />
{/if}
