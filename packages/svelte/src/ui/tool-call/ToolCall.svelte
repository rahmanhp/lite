<script lang="ts">
  import { ChevronDownStrokeIcon, WarningCircleStrokeIcon, WrenchStrokeIcon } from "@liteds/icons-svelte";
  import { Collapsible as CollapsiblePrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import { Spinner } from "../spinner";
  import Data from "./Data.svelte";
  import { LABELS, type ToolCallProps } from "./tool-call";

  /**
   * Figma `Web / Tool Call`: one thing the assistant does with a tool. A bordered card (radius lg) with a 32px icon tile,
   * the name and one line of details; the header opens the input and output. Closed by default, also after an error.
   */
  let { name, status = "running", details, input, output, icon, onRetry, labels, class: className, ...rest }: ToolCallProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const failed = $derived(status === "error");
  const hasData = $derived(input !== undefined || output !== undefined);
  const row = "flex min-w-0 flex-1 items-center gap-3";
</script>

{#snippet header()}
  <span
    aria-hidden="true"
    class={cn(
      "flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4",
      failed ? "bg-danger-subtle text-danger" : "bg-muted text-fg-muted",
    )}
  >
    {#if status === "running"}
      <Spinner size={16} class="[&_circle]:stroke-line-strong" />
    {:else if failed}
      <WarningCircleStrokeIcon />
    {:else}
      {#if icon}
        <Render node={icon} />
      {:else}
        <WrenchStrokeIcon />
      {/if}
    {/if}
  </span>
  <span class="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
    <span class="text-small font-medium text-fg">{name}</span>
    {#if details}
      <span class={cn("text-caption", failed ? "text-danger" : "text-fg-muted")}>{details}</span>
    {/if}
  </span>
{/snippet}

<CollapsiblePrimitive.Root
  data-slot="tool-call"
  data-status={status}
  class={cn("w-full rounded-lg border border-line bg-bg px-3 py-2.5", className)}
  {...rest}
>
  <div class="flex items-center gap-3">
    {#if hasData}
      <CollapsiblePrimitive.Trigger class={cn(row, "group cursor-pointer rounded-md")}>
        {@render header()}
        <ChevronDownStrokeIcon
          aria-hidden="true"
          class="size-4 shrink-0 text-fg-muted transition-transform duration-(--duration-slow) group-data-[state=open]:rotate-180"
        />
      </CollapsiblePrimitive.Trigger>
    {:else}
      <div class={row}>{@render header()}</div>
    {/if}
    {#if failed && onRetry}
      <Button size="sm" variant="secondary" onclick={onRetry}>
        {l.retry}
      </Button>
    {/if}
  </div>
  <!-- Announces the start and the result once, not every change of the details. -->
  <span role="status" class="sr-only">{status === "running" ? name : [name, details].filter(Boolean).join(", ")}</span>
  {#if hasData}
    <CollapsiblePrimitive.Content class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
      <div class="flex flex-col gap-3 pt-3">
        {#if input !== undefined}
          <Data label={l.input} value={input} />
        {/if}
        {#if output !== undefined}
          <Data label={l.output} value={output} />
        {/if}
      </div>
    </CollapsiblePrimitive.Content>
  {/if}
</CollapsiblePrimitive.Root>
