<script lang="ts">
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { AnchorContext } from "./popover";

  let { open = $bindable(false), children, ...rest }: PopoverPrimitive.RootProps = $props();

  const anchor = $state<{ element: HTMLElement | null }>({ element: null });
  AnchorContext.set(() => anchor);
</script>

<PopoverPrimitive.Root bind:open {...rest}>{@render children?.()}</PopoverPrimitive.Root>
