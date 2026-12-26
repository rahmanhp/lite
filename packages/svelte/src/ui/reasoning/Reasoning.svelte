<script lang="ts">
  import { BrainStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { Collapsible as CollapsiblePrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { Spinner } from "../spinner";
  import { LABELS, type ReasoningProps } from "./reasoning";

  /**
   * Figma `Web / Reasoning`: a quiet header (28px) that says the assistant is thinking, then how long it took, and opens
   * the steps next to a 2px line. Closed by default, so the reply comes first.
   */
  let {
    status = "done",
    seconds,
    onOpenChange,
    defaultOpen = false,
    labels,
    class: className,
    open = $bindable(),
    children,
    ...rest
  }: ReasoningProps = $props();

  const setOpen = (next: boolean) => {
    open = next;
    onOpenChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const thinking = $derived(status === "thinking");
  let choice = $state<boolean | null>(null);
  const isOpen = $derived(open ?? choice ?? (thinking && defaultOpen));
  const row = "flex min-h-7 w-fit items-center gap-2 rounded-sm text-left text-small text-fg-muted";
</script>

{#snippet header()}
  {#if thinking}
    <Spinner size={16} />
  {:else}
    <BrainStrokeIcon aria-hidden="true" class="size-4 shrink-0" />
  {/if}
  {thinking ? l.thinking : l.done(seconds)}
{/snippet}

<CollapsiblePrimitive.Root
  data-slot="reasoning"
  data-status={status}
  open={isOpen}
  onOpenChange={(next) => {
    choice = next;
    setOpen(next);
  }}
  class={cn("w-full", className)}
  {...rest}
>
  {#if children}
    <CollapsiblePrimitive.Trigger class={cn(row, "group cursor-pointer transition-colors hover:text-fg")}>
      {@render header()}
      <ChevronDownStrokeIcon
        aria-hidden="true"
        class="size-3.5 shrink-0 transition-transform duration-(--duration-slow) group-data-[state=open]:rotate-180"
      />
    </CollapsiblePrimitive.Trigger>
  {:else}
    <div class={row}>{@render header()}</div>
  {/if}
  <!-- The steps are never read out loud while they are written; only the start is announced. -->
  <span role="status" class="sr-only">{thinking ? l.thinking : ""}</span>
  <CollapsiblePrimitive.Content class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
    <div class="mt-2 flex flex-col gap-2.5 border-l-2 border-line pl-4 text-small text-fg-muted">
      {@render children?.()}
    </div>
  </CollapsiblePrimitive.Content>
</CollapsiblePrimitive.Root>
