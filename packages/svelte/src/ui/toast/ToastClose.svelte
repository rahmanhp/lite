<script lang="ts">
  import { CancelStrokeIcon } from "@liteds/icons-svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  import { CloseContext } from "./toast";

  /** The close (×) button; give it an `aria-label`. */
  let {
    ref = $bindable(null),
    onclick,
    class: className,

    ...rest
  }: WithRef<HTMLButtonAttributes, "button"> = $props();

  const close = CloseContext.get();
</script>

<button
  bind:this={ref}
  type="button"
  data-toast-close=""
  onclick={(event) => {
    onclick?.(event);
    if (!event.defaultPrevented) close()();
  }}
  class={cn(
    "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:bg-muted hover:text-fg [&_svg]:size-4",
    className,
  )}
  {...rest}
>
  <CancelStrokeIcon aria-hidden="true" />
</button>
