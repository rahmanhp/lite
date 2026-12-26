<script lang="ts">
  import type { HTMLOlAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ToastsContext } from "./toast";

  /** Where toasts appear: bottom right (full width on mobile), newest on top. F8 moves the focus to it. */
  let {
    ref = $bindable(null),
    label = "Notifications ({hotkey})",
    hotkey = "F8",
    class: className,
    ...rest
  }: WithRef<HTMLOlAttributes, "ol"> & {
    /** Names the region. `{hotkey}` is replaced with the key. */
    label?: string;
    /** The key that moves the focus to the toasts. */
    hotkey?: string;
  } = $props();

  const toasts = ToastsContext.get()();
  $effect(() => {
    toasts.viewport = ref;
    return () => (toasts.viewport = null);
  });
  const pause = () => (toasts.paused = true);
  const resume = () => (toasts.paused = false);
</script>

<svelte:window onblur={pause} onfocus={resume} />
<svelte:document
  onkeydown={(event) => {
    if (event.key === hotkey) ref?.focus();
  }}
/>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  role="region"
  aria-label={label.replace("{hotkey}", hotkey)}
  tabindex="-1"
  style:pointer-events={toasts.count > 0 ? undefined : "none"}
  onpointermove={pause}
  onpointerleave={(event) => {
    if (!event.currentTarget.contains(document.activeElement)) resume();
  }}
  onfocusin={pause}
  onfocusout={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) resume();
  }}
>
  <ol
    bind:this={ref}
    tabindex="-1"
    data-slot="toast-viewport"
    class={cn("fixed right-0 bottom-0 z-50 m-0 flex w-full list-none flex-col-reverse gap-2 p-4 outline-none sm:max-w-98", className)}
    {...rest}
  ></ol>
</div>
