<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { CodeBlockProps } from "./code-block";
  import CopyButton from "./CopyButton.svelte";

  /** Figma `Web / Code Block`: an r8 `surface` frame, a 40px header with a Ghost copy button, Lite Mono (Code) body. */
  let {
    ref = $bindable(null),
    code,
    title,
    copyLabel,
    copiedLabel,
    copyButton = true,
    class: className,
    children,
    ...rest
  }: WithRef<CodeBlockProps, "figure"> = $props();
</script>

{#snippet copy()}
  {#if copyButton}
    <CopyButton text={code} label={copyLabel} {copiedLabel} class={cn(!title && "absolute top-2 right-2")} />
  {/if}
{/snippet}

<figure
  bind:this={ref}
  data-slot="code-block"
  class={cn("relative w-full overflow-hidden rounded-md border border-line bg-surface", className)}
  {...rest}
>
  {#if title}
    <figcaption class="flex h-10 items-center justify-between gap-2 border-b border-line px-3">
      <span class="truncate text-caption font-medium text-fg-muted">{title}</span>
      {@render copy()}
    </figcaption>
  {/if}
  {#if !title}
    {@render copy()}
  {/if}
  <!-- Focusable so keyboard users can scroll a long line sideways. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre
    tabindex={0}
    class={cn("overflow-x-auto p-4 focus-visible:-outline-offset-2 font-mono text-code text-fg", !title && copyButton && "pr-12")}><code
      >{#if children}{@render children()}{:else}{code}{/if}</code
    ></pre>
</figure>
