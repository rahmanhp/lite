<script lang="ts">
  import { CheckStrokeIcon, CopyStrokeIcon, EyeSlashStrokeIcon, EyeStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { fieldAction, fieldBox, fieldSizes, fieldText } from "../input-utils";
  import { type CopyFieldProps, LABELS } from "./copy-field";

  /** Text people take somewhere else: a link, a key or a code, in a field they can't change, with a Copy button. */
  let {
    ref = $bindable(null),
    value,
    size = "md",
    secret = false,
    onCopied,
    labels,
    class: className,
    onfocus,
    ...rest
  }: WithRef<CopyFieldProps, "input"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let shown = $state(untrack(() => !secret));
  let copied = $state(false);
  $effect(() => {
    if (!copied) return;
    const timer = setTimeout(() => (copied = false), 2000);
    return () => clearTimeout(timer);
  });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
      onCopied?.();
    } catch {
      // The browser refused the clipboard: say nothing rather than a false "Copied". The text can still be selected.
    }
  };
</script>

<div data-slot="copy-field" class={cn(fieldBox, fieldSizes[size], className)}>
  <!-- Copying the selection of a hidden key gives the key, not the dots. -->
  <input
    bind:this={ref}
    type="text"
    readonly
    value={shown ? value : "•".repeat(Math.min(value.length, 24))}
    onfocus={(event) => {
      onfocus?.(event);
      event.currentTarget.select();
    }}
    oncopy={(event) => {
      if (shown) return;
      event.preventDefault();
      event.clipboardData?.setData("text/plain", value);
    }}
    class={cn(fieldText, "truncate pr-2 pl-3 font-mono")}
    {...rest}
  />{#if secret}
    <button type="button" aria-label={shown ? l.hide : l.show} onclick={() => (shown = !shown)} class={cn(fieldAction, "mr-1.5")}>
      {#if shown}
        <EyeSlashStrokeIcon aria-hidden="true" />
      {:else}
        <EyeStrokeIcon aria-hidden="true" />
      {/if}
    </button>
  {/if}<button
    type="button"
    onclick={copy}
    class={cn(
      "flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-r-md border-l border-line px-3 text-small font-medium transition-colors hover:bg-muted focus-visible:-outline-offset-2 [&_svg]:size-4",
      copied && "text-success",
    )}
  >
    {#if copied}
      <CheckStrokeIcon aria-hidden="true" class="animate-spring-in" />
    {:else}
      <CopyStrokeIcon aria-hidden="true" />
    {/if}
    <!-- Both words take the same place, so the field does not change its width. -->
    <span class="grid *:col-start-1 *:row-start-1">
      <span aria-hidden={copied || undefined} class={cn(copied && "invisible")}>{l.copy}</span>
      <span aria-hidden={!copied || undefined} class={cn(!copied && "invisible")}>{l.copied}</span>
    </span>
  </button><span role="status" class="sr-only">{copied ? l.copied : ""}</span>
</div>
