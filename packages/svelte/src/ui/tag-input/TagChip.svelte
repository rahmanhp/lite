<script lang="ts">
  import { CancelStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import type { TagChipProps } from "./tag-input";

  /** One value inside a field, with a button to remove it. Shared by Tag Input, People Picker and Mention Input. */
  let {
    ref = $bindable(null),
    leading,
    invalid,
    onRemove,
    removeLabel,
    disabled,
    onKeyDown,
    class: className,
    children,
    ...rest
  }: WithRef<TagChipProps, "li"> = $props();
</script>

<li
  bind:this={ref}
  data-slot="tag-chip"
  class={cn(
    "flex h-6 max-w-full min-w-0 animate-spring-in items-center gap-1 rounded-sm bg-muted text-caption text-fg has-[button:focus-visible]:bg-primary-subtle",
    leading ? "pl-0.5" : "pl-2",
    (!onRemove || disabled) && "pr-2",
    disabled && "border border-line bg-transparent text-fg-muted",
    invalid && "bg-danger-subtle text-danger",
    className,
  )}
  {...rest}
>
  <Render node={leading} />
  <span class="truncate">{@render children?.()}</span>
  {#if onRemove && !disabled}
    <!-- Backspace and the arrow keys reach it from the field, so the tags don't add stops to the Tab order. -->
    <button
      type="button"
      tabindex={-1}
      data-slot="tag-chip-remove"
      aria-label={removeLabel}
      onclick={onRemove}
      onkeydown={onKeyDown}
      class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-current opacity-70 hover:opacity-100 focus-visible:-outline-offset-2 focus-visible:opacity-100"
    >
      <CancelStrokeIcon aria-hidden="true" class="size-3" />
    </button>
  {/if}
</li>
