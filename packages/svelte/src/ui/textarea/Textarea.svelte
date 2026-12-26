<script lang="ts">
  import { untrack } from "svelte";
  import type { HTMLTextareaAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Textarea`: 3 or 5 rows, the Input states, padding 8/12. */
  let {
    ref = $bindable(null),
    class: className,
    rows = 3,
    defaultValue,
    value = $bindable(),
    ...rest
  }: WithRef<HTMLTextareaAttributes, "textarea"> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });
</script>

<textarea
  bind:this={ref}
  data-slot="textarea"
  {rows}
  {defaultValue}
  bind:value
  class={cn(
    "flex w-full min-w-0 resize-y rounded-md border border-line bg-bg px-3 py-2 text-small text-fg transition-colors placeholder:text-fg-subtle hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none aria-invalid:border-danger aria-invalid:focus-visible:ring-danger disabled:cursor-not-allowed disabled:border-line disabled:bg-muted disabled:text-fg-subtle",
    className,
  )}
  {...rest}></textarea>
