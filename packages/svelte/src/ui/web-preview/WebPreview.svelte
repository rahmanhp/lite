<script lang="ts">
  import {
    ArrowClockwiseStrokeIcon,
    ArrowLeftStrokeIcon,
    ArrowRightStrokeIcon,
    ArrowsSquareOutStrokeIcon,
    LockStrokeIcon,
  } from "@liteds/icons-svelte";
  import { onMount } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { IconButton } from "../icon-button";
  import { StatusMark } from "../status-mark";
  import { DEVICES, LABELS, type WebPreviewDevice, type WebPreviewProps, WIDTH } from "./web-preview";

  /**
   * A page the assistant built, running in a small browser: an address, reload, and a switch between the widths of a
   * desktop, a tablet and a phone. The page runs in a sandbox. It fills the height of its parent.
   */
  let {
    ref = $bindable(null),
    src,
    html,
    title,
    onAddressChange,
    onBack,
    onForward,
    status = "ready",
    onDeviceChange,
    openHref,
    sandbox = "allow-scripts allow-forms",
    labels,
    class: className,
    address = $bindable(),
    device = $bindable("desktop"),
    ...rest
  }: WithRef<WebPreviewProps, "section"> = $props();

  const setAddress = (next: string) => {
    address = next;
    onAddressChange?.(next);
  };
  const setDevice = (next: WebPreviewDevice) => {
    device = next;
    onDeviceChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  let reloads = $state(0);
  const page = $derived(`${reloads}|${src ?? ""}|${html ?? ""}`);
  let loaded = $state<string>();
  const shownAddress = $derived(address ?? src ?? "");
  // What people type, until the page goes to another address.
  let draft = $derived(shownAddress);
  // Only in the browser: a page sent with the HTML could finish loading before Svelte listens.
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
  const loading = $derived(status === "loading" || (status === "ready" && loaded !== page));
</script>

{#snippet step(label: string, run: (() => void) | undefined, Icon: typeof ArrowLeftStrokeIcon)}
  <IconButton size="sm" aria-label={label} disabled={!run} onclick={run}>
    <Icon />
  </IconButton>
{/snippet}

<section
  bind:this={ref}
  data-slot="web-preview"
  data-device={device}
  aria-label={l.preview}
  aria-busy={loading || undefined}
  class={cn("flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-bg text-left", className)}
  {...rest}
>
  <header class="flex items-center gap-1 border-b border-line p-1.5">
    {#if onBack || onForward}
      {@render step(l.back, onBack, ArrowLeftStrokeIcon)}
      {@render step(l.forward, onForward, ArrowRightStrokeIcon)}
    {/if}
    <IconButton size="sm" aria-label={l.reload} onclick={() => (reloads = reloads + 1)}>
      <ArrowClockwiseStrokeIcon class={cn(loading && "animate-spin")} />
    </IconButton>
    <form
      onsubmit={(event) => {
        event.preventDefault();
        setAddress(draft.trim());
      }}
      class="mx-1 flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-muted px-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring"
    >
      <LockStrokeIcon aria-hidden="true" class="size-3.5 shrink-0 text-fg-muted" />
      <input
        bind:value={draft}
        type="text"
        inputmode="url"
        autocapitalize="none"
        spellcheck={false}
        aria-label={l.address}
        readonly={!onAddressChange}
        onkeydown={(event) => {
          if (event.key === "Escape") draft = shownAddress;
        }}
        class="w-full min-w-0 truncate bg-transparent text-caption text-fg outline-none"
      />
    </form>
    {#if onDeviceChange}
      <span role="group" aria-label={l.size} class="hidden items-center sm:flex">
        {#each DEVICES as [name, Icon] (name)}
          <IconButton
            size="sm"
            aria-label={l[name]}
            aria-pressed={device === name}
            onclick={() => setDevice(name)}
            class="text-fg-muted aria-pressed:bg-muted aria-pressed:text-fg"
          >
            <Icon />
          </IconButton>
        {/each}
      </span>
    {/if}
    {#if openHref}
      <IconButton size="sm" aria-label={l.open}>
        {#snippet child({ props })}
          <a {...props} href={openHref} target="_blank" rel="noopener"><ArrowsSquareOutStrokeIcon /></a>
        {/snippet}
      </IconButton>
    {/if}
  </header>
  <div class="relative flex min-h-0 flex-1 justify-center overflow-hidden bg-surface">
    <span aria-hidden="true" class={cn("absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden", !loading && "hidden")}>
      <span class="block h-full w-2/5 animate-loading-bar bg-primary"></span>
    </span>
    {#if status === "error"}
      <div role="alert" class="m-auto flex max-w-70 flex-col items-center gap-1 p-6 text-center">
        <StatusMark status="error" class="mb-2 size-8 [&_svg]:size-4" />
        <p class="text-small font-medium text-fg">{l.errorTitle}</p>
        <p class="text-small text-fg-muted">{l.errorText}</p>
      </div>
    {:else if status === "ready" && mounted}
      {#key reloads}
        <iframe
          {title}
          src={html === undefined ? src : undefined}
          srcdoc={html}
          {sandbox}
          onload={() => (loaded = page)}
          style:max-width={WIDTH[device]}
          class={cn(
            "h-full w-full bg-(--liteds-white) transition-[max-width,opacity] duration-(--duration-spring-gentle) ease-spring-gentle",
            device !== "desktop" && "border-x border-line",
            loaded !== page && "opacity-0",
          )}
        ></iframe>
      {/key}
    {/if}
  </div>
  <span role="status" class="sr-only">{loading ? l.loading : ""}</span>
</section>
