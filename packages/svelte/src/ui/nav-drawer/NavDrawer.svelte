<script lang="ts">
  import { Dialog as DrawerPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { type NavDrawerProps, WIDE } from "./nav-drawer";

  /**
   * Figma `Menu open` frames. Up to 1024px the docs sidebar slides in from the left under the 64px header, over a plain
   * scrim (no blur). Modal: page scroll is locked and focus is trapped. Closes on Escape, a tap outside, a link inside
   * (a new page) or when the window grows past 1024px.
   */
  let {
    ref = $bindable(null),
    onOpenChange,
    title,
    trigger,
    closeWhenWide = true,
    class: className,
    onclick,
    open = $bindable(),
    children,
    ...rest
  }: WithRef<NavDrawerProps> = $props();

  const setOpen = (next: boolean) => {
    open = next;
    onOpenChange?.(next);
  };

  $effect(() => {
    if (!open || !closeWhenWide) return;
    const wide = window.matchMedia(WIDE);
    const close = () => wide.matches && setOpen(false);
    close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  });
  const closeOnLink = (event: MouseEvent & { currentTarget: HTMLDivElement }) => {
    onclick?.(event);
    if ((event.target as HTMLElement).closest("a[href]")) setOpen(false);
  };
</script>

<DrawerPrimitive.Root {open} onOpenChange={setOpen}>
  <Render node={trigger} />
  <DrawerPrimitive.Portal>
    <DrawerPrimitive.Overlay
      data-slot="nav-drawer-overlay"
      class="fixed inset-x-0 top-16 bottom-0 z-40 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out"
    />
    <DrawerPrimitive.Content
      bind:ref
      data-slot="nav-drawer"
      aria-describedby={undefined}
      onclick={closeOnLink}
      class={cn(
        "fixed top-16 bottom-0 left-0 z-40 flex w-80 max-w-[calc(100%-3rem)] flex-col overflow-y-auto overscroll-contain border-r border-line bg-bg text-fg shadow-lg outline-none data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
        className,
      )}
      {...rest}
    >
      <DrawerPrimitive.Title class="sr-only">
        {#snippet child({ props })}
          <h2 {...props} role={undefined} aria-level={undefined}>{title}</h2>
        {/snippet}
      </DrawerPrimitive.Title>
      {@render children?.()}
    </DrawerPrimitive.Content>
  </DrawerPrimitive.Portal>
</DrawerPrimitive.Root>
