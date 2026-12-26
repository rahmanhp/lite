<script lang="ts">
  import { Portal } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { CloseContext, ICONS, spoken, type ToastProps, ToastsContext, toastVariants } from "./toast";

  let {
    ref = $bindable(null),
    open = $bindable(true),
    onOpenChange,
    duration,
    tone,
    class: className,
    children,
    ...rest
  }: ToastProps = $props();

  const Icon = $derived(ICONS[tone ?? "default"]);
  const toasts = ToastsContext.get()();
  // It stays on the page until its closing animation is over.
  let leaving = $state(false);
  let news = $state("");
  let swipe = $state<"end">();
  let from: { x: number; y: number } | null = null;

  const close = () => {
    // The focus goes to the other toasts instead of getting lost.
    if (ref?.contains(document.activeElement)) toasts.viewport?.focus();
    leaving = true;
    open = false;
    onOpenChange?.(false);
  };
  CloseContext.set(() => close);

  const time = $derived(duration ?? toasts.duration);
  let left = 0;
  $effect(() => {
    if (open) left = time;
  });
  $effect(() => {
    if (!open || toasts.paused || time === Infinity) return;
    const start = Date.now();
    const timer = setTimeout(close, left);
    return () => {
      clearTimeout(timer);
      left -= Date.now() - start;
    };
  });
  $effect(() => {
    if (!open || !ref) return;
    const element = ref;
    // Screen readers read a region that changes, not one that arrives with its text.
    const start = setTimeout(() => (news = [toasts.label, ...spoken(element)].join(" ")), 50);
    const end = setTimeout(() => (news = ""), 1000);
    return () => {
      clearTimeout(start);
      clearTimeout(end);
      leaving = true;
    };
  });
  $effect(() => {
    if (!open && !leaving) return;
    untrack(() => (toasts.count += 1));
    return () => (toasts.count -= 1);
  });
  $effect(() => {
    if (open || !leaving) return;
    let gone = false;
    Promise.allSettled(ref?.getAnimations().map((animation) => animation.finished) ?? []).then(() => {
      if (!gone) leaving = false;
    });
    return () => {
      gone = true;
    };
  });
</script>

{#if toasts.viewport && (open || leaving)}
  <Portal to={toasts.viewport}>
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
    <li
      bind:this={ref}
      tabindex="0"
      data-slot="toast"
      data-state={open ? "open" : "closed"}
      data-swipe={swipe}
      style="user-select: none; touch-action: pan-y"
      class={cn(toastVariants({ tone }), className)}
      onkeydown={(event) => {
        if (event.key === "Escape") close();
      }}
      onpointerdown={(event) => {
        if (event.button === 0) from = { x: event.clientX, y: event.clientY };
      }}
      onpointermove={(event) => {
        // A swipe to the right puts it away.
        if (!from || event.clientX - from.x < 50 || Math.abs(event.clientY - from.y) > 50) return;
        from = null;
        swipe = "end";
        close();
      }}
      onpointerup={() => (from = null)}
      onpointercancel={() => (from = null)}
      {...rest}
    >
      {#if Icon}
        <Icon aria-hidden="true" />
      {/if}
      {@render children?.()}
    </li>
  </Portal>
  <Portal>
    <span role={tone === "danger" ? "alert" : "status"} class="sr-only">{news}</span>
  </Portal>
{/if}
