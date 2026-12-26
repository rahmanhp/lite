<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { CommandListProps } from "./command";
  import { useCommand } from "./command.svelte";

  let { ref = $bindable(null), label = "Suggestions", class: className, children, ...rest }: WithRef<CommandListProps, "div"> = $props();

  const command = useCommand();
  $effect(() => {
    command.list = ref;
    return () => (command.list = null);
  });
</script>

<div
  bind:this={ref}
  id={command.listId}
  data-slot="command-list"
  role="listbox"
  tabindex="-1"
  aria-label={label}
  class={cn("max-h-75 overflow-y-auto bg-bg px-1 pt-1 pb-2", className)}
  {...rest}
>
  {@render children?.()}
</div>
