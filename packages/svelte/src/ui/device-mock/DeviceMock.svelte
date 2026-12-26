<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { BODY, type DeviceMockProps, SCREEN } from "./device-mock";

  /** A drawn phone, tablet, laptop or browser around a picture or a small demo. It takes the width you give it. */
  let { ref = $bindable(null), device = "phone", url, class: className, children, ...rest }: WithRef<DeviceMockProps, "div"> = $props();

  const phone = $derived(device === "phone");
</script>

{#if device === "browser"}
  <div
    bind:this={ref}
    data-slot="device-mock"
    data-device={device}
    class={cn("flex w-full max-w-160 flex-col overflow-hidden rounded-lg border border-line bg-bg shadow-lg", className)}
    {...rest}
  >
    <div class="flex h-9 shrink-0 items-center gap-3 border-b border-line bg-surface px-3">
      <span aria-hidden="true" class="flex gap-1.5">
        {#each [0, 1, 2] as i (i)}
          <span class="size-2.5 rounded-full bg-line-strong"></span>
        {/each}
      </span>
      {#if url}
        <span class="mx-auto max-w-3/5 min-w-0 truncate rounded-sm bg-muted px-3 text-caption leading-5 text-fg-muted">
          <Render node={url} />
        </span>
      {/if}
      {#if url}
        <span class="w-10.5"></span>
      {/if}
    </div>
    <div class="relative aspect-[16/10] overflow-hidden">{@render children?.()}</div>
  </div>
{:else}
  {#if device === "laptop"}
    <div bind:this={ref} data-slot="device-mock" data-device={device} class={cn("w-full max-w-160", className)} {...rest}>
      <div class={cn("mx-[8%] aspect-[16/10] rounded-t-[3%_5%] p-[1.6%]", BODY)}>
        <div class={cn(SCREEN, "rounded-[1%]")}>{@render children?.()}</div>
      </div>
      <div
        aria-hidden="true"
        class="relative aspect-[60/1.4] rounded-t-sm rounded-b-[2%_100%] bg-linear-to-b from-(--liteds-neutral-300) to-(--liteds-neutral-500) shadow-md"
      >
        <span class="absolute inset-x-[43%] top-0 h-2/5 rounded-b-sm bg-(--liteds-neutral-500)"></span>
      </div>
    </div>
  {:else}
    <div
      bind:this={ref}
      data-slot="device-mock"
      data-device={device}
      class={cn("w-full", phone ? "max-w-64" : "max-w-96", className)}
      {...rest}
    >
      <!-- In a box of its own, because a padding in % counts from the box around it. -->
      <div class={cn(phone ? "aspect-[9/19] rounded-[16%/7.6%] p-[3.5%]" : "aspect-[3/4] rounded-[7%/5.25%] p-[4%]", BODY)}>
        <div class={cn(SCREEN, phone ? "rounded-[13.5%/6.1%]" : "rounded-[3.6%/2.7%]")}>
          {@render children?.()}{#if phone}
            <span
              aria-hidden="true"
              class="absolute top-[1.6%] left-1/2 aspect-[3.4/1] w-[30%] -translate-x-1/2 rounded-full bg-(--liteds-neutral-950)"
            ></span>
          {/if}
        </div>
      </div>
    </div>
  {/if}
{/if}
