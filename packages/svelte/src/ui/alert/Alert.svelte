<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { type AlertProps, alertVariants, ICONS } from "./alert";

  /** Danger and Warning are announced right away (`role="alert"`); Info and Success politely (`role="status"`). */
  let { ref = $bindable(null), class: className, tone, icon, action, children, ...rest }: WithRef<AlertProps, "div"> = $props();

  const t = $derived(tone ?? "info");
  const Icon = $derived(ICONS[t]);
</script>

<div
  bind:this={ref}
  data-slot="alert"
  role={t === "danger" || t === "warning" ? "alert" : "status"}
  class={cn(alertVariants({ tone }), className)}
  {...rest}
>
  {#if icon === undefined}
    <Icon aria-hidden="true" />
  {:else}
    <Render node={icon} />
  {/if}
  <div class="flex min-w-0 flex-1 flex-col gap-0.5">
    {@render children?.()}
  </div>
  <Render node={action} />
</div>
