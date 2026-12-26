<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuSeparator } from "../overlay-styles";
  import { useCommand } from "./command.svelte";

  /** Decorative: a listbox may only hold options and groups, so the line is hidden from assistive tech. */
  let { ref = $bindable(null), class: className, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();

  const command = useCommand();
</script>

{#if command.query.trim() === ""}
  <div bind:this={ref} aria-hidden="true" class={cn(menuSeparator, "mx-0 my-1", className)} {...rest}></div>
{/if}
