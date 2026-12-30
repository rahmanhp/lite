<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../dropdown-menu";
  import { LABELS, type SplitButtonProps, WIDTHS } from "./split-button";

  /** The usual action in one press, and other ways to do it in a menu next to it. */
  let {
    ref = $bindable(null),
    variant = "primary",
    size,
    menu,
    align = "end",
    open = $bindable(false),
    onOpenChange,
    labels,
    disabled,
    loading,
    class: className,
    ...rest
  }: WithRef<SplitButtonProps, "button"> = $props();

  const l = $derived({ ...LABELS, ...labels });
</script>

<div data-slot="split-button" class={cn("inline-flex", className)}>
  <Button bind:ref {variant} {size} {disabled} {loading} class="rounded-r-none focus-visible:z-10" {...rest as object} />
  <DropdownMenu bind:open {onOpenChange}>
    <DropdownMenuTrigger>
      {#snippet child({ props })}
        <Button
          {...props}
          {variant}
          {size}
          disabled={disabled || loading}
          aria-label={l.more}
          class={cn(
            "group/more rounded-l-none border-l px-0 focus-visible:z-10",
            variant !== "secondary" && "border-l-primary-fg/30",
            variant === "secondary" && "border-l-0 data-[state=open]:bg-muted",
            WIDTHS[size ?? "md"],
          )}
        >
          <ChevronDownStrokeIcon
            aria-hidden="true"
            class="transition-transform duration-(--duration-slow) group-data-[state=open]/more:rotate-180"
          />
        </Button>
      {/snippet}
    </DropdownMenuTrigger>
    <DropdownMenuContent collisionPadding={8} {align}>
      <Render node={menu} />
    </DropdownMenuContent>
  </DropdownMenu>
</div>
