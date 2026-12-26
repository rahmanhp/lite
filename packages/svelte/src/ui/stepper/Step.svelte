<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type StepProps, StepperContext } from "./stepper";

  /** Figma `Web / Step`: Done (`primary` with a check), Current (`link` ring), Upcoming (`line-strong` ring, muted). */
  let { ref = $bindable(null), class: className, status, index, statusLabel, children, ...rest }: WithRef<StepProps, "li"> = $props();

  const stepperOf = StepperContext.get();
  const first = stepperOf().next() === 0;
  const horizontal = $derived(stepperOf().orientation === "horizontal");
</script>

{#if !first}
  <li role="presentation" aria-hidden="true" class={cn("bg-line", horizontal ? "h-px w-10" : "ml-3 h-4 w-px")}></li>
{/if}
<li
  bind:this={ref}
  data-slot="step"
  data-status={status}
  aria-current={status === "current" ? "step" : undefined}
  class={cn("flex items-center gap-2 text-small font-semibold", status === "upcoming" ? "text-fg-muted" : "text-fg", className)}
  {...rest}
>
  <span
    aria-hidden="true"
    class={cn(
      "flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-medium",
      status === "done" && "bg-primary text-primary-fg",
      status === "current" && "border-2 border-link text-link",
      status === "upcoming" && "border border-line-strong text-fg-muted",
    )}
  >
    {#if status === "done"}
      <CheckStrokeIcon class="size-3.5" />
    {:else}
      {index}
    {/if}
  </span>
  {@render children?.()}
  {#if statusLabel}
    <span class="sr-only">({statusLabel})</span>
  {/if}
</li>
