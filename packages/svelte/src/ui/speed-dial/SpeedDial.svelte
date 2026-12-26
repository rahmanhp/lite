<script lang="ts">
  import { PlusStrokeIcon } from "@liteds/icons-svelte";
  import { DropdownMenu as MenuPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import type { SpeedDialProps } from "./speed-dial";

  /**
   * One round button that opens a few ways to start something. Place it in a corner with `class`
   * (`fixed right-4 bottom-4`). It is a menu, so the arrow keys and Escape work.
   */
  let {
    ref = $bindable(null),
    actions,
    icon,
    side = "top",
    onOpenChange,
    class: className,
    open = $bindable(),
    ...rest
  }: WithRef<SpeedDialProps, "button"> = $props();

  const setOpen = (next: boolean) => {
    open = next;
    onOpenChange?.(next);
  };

  const row = $derived(side === "left" || side === "right");
</script>

<MenuPrimitive.Root {open} onOpenChange={setOpen}>
  <MenuPrimitive.Trigger>
    {#snippet child({ props })}
      <button
        {...props}
        bind:this={ref}
        type="button"
        data-slot="speed-dial"
        class={cn(
          "inline-flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6 [&_svg]:transition-transform [&_svg]:duration-(--duration-spring-snappy) [&_svg]:ease-spring-snappy data-[state=open]:[&_svg]:rotate-45",
          className,
        )}
        {...rest}
      >
        {#if icon}
          <Render node={icon} />
        {:else}
          <PlusStrokeIcon aria-hidden="true" />
        {/if}
      </button>
    {/snippet}
  </MenuPrimitive.Trigger>
  <MenuPrimitive.Portal>
    <MenuPrimitive.Content
      {side}
      preventScroll={false}
      align={row ? "center" : "end"}
      alignOffset={row ? 0 : 6}
      sideOffset={12}
      loop
      class={cn(
        "group z-50 flex gap-2.5 outline-none data-[state=closed]:animate-fade-out",
        row ? "items-center" : "flex-col items-end",
        // The first action is always the one next to the button.
        side === "top" && "flex-col-reverse",
        side === "left" && "flex-row-reverse",
      )}
    >
      {#each actions as action, i (action.label)}
        <MenuPrimitive.Item
          disabled={action.disabled}
          onSelect={action.onSelect}
          style={css({ animationDelay: `${i * 35}ms` })}
          class="group/action flex animate-spring-in cursor-pointer items-center gap-2.5 outline-none [animation-fill-mode:backwards] data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
        >
          <span
            class={cn(
              "rounded-md border border-line bg-bg px-2.5 py-1 text-caption font-medium whitespace-nowrap text-fg shadow-sm",
              row && "sr-only",
            )}
          >
            {action.label}
          </span>
          <span
            aria-hidden="true"
            class="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-md outline-offset-2 transition-colors group-data-[highlighted]/action:bg-muted group-data-[highlighted]/action:outline-2 group-data-[highlighted]/action:outline-ring [&_svg]:size-5"
          >
            <Render node={action.icon} />
          </span>
        </MenuPrimitive.Item>
      {/each}
    </MenuPrimitive.Content>
  </MenuPrimitive.Portal>
</MenuPrimitive.Root>
