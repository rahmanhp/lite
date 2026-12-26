<script lang="ts">
  import { MagnifyingStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { CommandInputProps } from "./command";
  import CommandSearch from "./CommandSearch.svelte";

  /** The 48px search row; give it an `aria-label` or a visible label. */
  let { ref = $bindable(null), value = $bindable(), class: className, ...rest }: WithRef<CommandInputProps, "input"> = $props();
</script>

<div data-slot="command-input" class="flex h-12 items-center gap-2.5 border-b border-line px-4">
  <MagnifyingStrokeIcon aria-hidden="true" class="size-4.5 shrink-0 text-fg-muted" />
  <CommandSearch
    bind:ref
    bind:value
    class={cn("h-full w-full min-w-0 bg-transparent text-body outline-none placeholder:text-fg-subtle", className)}
    {...rest}
  />
</div>
