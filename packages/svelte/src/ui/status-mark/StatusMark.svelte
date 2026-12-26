<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ICONS, type StatusMarkProps, TONES } from "./status-mark";

  /**
   * The 20px round mark of a task, a step, an agent or a node: a dashed ring that has not started, an arc that turns
   * while it runs, then a check, a cross, a dash or a hand. A new state springs in.
   */
  let { ref = $bindable(null), status, label, class: className, ...rest }: WithRef<StatusMarkProps, "span"> = $props();

  const Icon = $derived(status === "pending" || status === "running" ? null : ICONS[status]);
</script>

<span
  bind:this={ref}
  data-slot="status-mark"
  data-status={status}
  role={label ? "img" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : true}
  class={cn("inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors", TONES[status], className)}
  {...rest}
>
  {#if Icon}
    {#key status}
      <Icon aria-hidden="true" class="size-3 animate-spring-in" />
    {/key}
  {:else}
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke-width={status === "pending" ? 1.5 : 2}
      stroke-linecap="round"
      class={cn("size-full", status === "running" && "animate-spin")}
    >
      <circle
        cx="10"
        cy="10"
        r="8"
        stroke-dasharray={status === "pending" ? "2.2 4.08" : undefined}
        class={status === "pending" ? "stroke-current" : "stroke-line"}
      ></circle>
      {#if status === "running"}
        <path d="M10 2a8 8 0 0 1 8 8" class="stroke-current"></path>
      {/if}
    </svg>
  {/if}
</span>
