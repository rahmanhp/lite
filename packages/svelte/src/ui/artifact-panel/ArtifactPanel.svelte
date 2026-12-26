<script lang="ts">
  import {
    CancelStrokeIcon,
    CodeStrokeIcon,
    DownloadSimpleStrokeIcon,
    EyeStrokeIcon,
    FileTextStrokeIcon,
    FullscreenEnterStrokeIcon,
    FullscreenExitStrokeIcon,
  } from "@liteds/icons-svelte";
  import { Tabs as TabsPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { BranchSwitcher } from "../branch-switcher";
  import { CopyButton } from "../code-block";
  import { IconButton } from "../icon-button";
  import { Spinner } from "../spinner";
  import { type ArtifactPanelProps, LABELS } from "./artifact-panel";

  /**
   * The place for work that is too big for a message: a page, a document, a drawing. A bar with the title, the version
   * and what you can do with it, then the work itself, as a preview or as code. It fills the height of its parent.
   */
  let {
    ref = $bindable(null),
    title,
    type,
    icon,
    preview,
    code,
    codeView,
    status = "ready",
    versions = 1,
    onVersionChange,
    onDownload,
    onExpandedChange,
    onClose,
    labels,
    class: className,
    version = $bindable(0),
    expanded = $bindable(false),
    ...rest
  }: WithRef<ArtifactPanelProps, "section"> = $props();

  const setVersion = (next: number) => {
    version = next;
    onVersionChange?.(next);
  };
  const setExpanded = (next: boolean) => {
    expanded = next;
    onExpandedChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  let view = $state<string>(untrack(() => (preview === undefined ? "code" : "preview")));
  const both = $derived(preview !== undefined && code !== undefined);
  const tab =
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2 max-sm:px-1.5 text-caption font-medium text-fg-muted transition-colors hover:text-fg data-[state=active]:bg-bg data-[state=active]:text-fg data-[state=active]:shadow-sm focus-visible:outline-none [&_svg]:size-3.5";
</script>

{#snippet source()}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex={0} class="h-full overflow-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"><code
      ><Render node={codeView ?? code} /></code
    ></pre>
{/snippet}

<TabsPrimitive.Root bind:value={view}>
  {#snippet child({ props })}
    <section
      {...props}
      bind:this={ref}
      data-slot="artifact-panel"
      data-status={status}
      aria-label={title}
      class={cn("flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-bg text-left", className)}
      {...rest}
    >
      <header class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-2 pr-2 pl-3 max-sm:gap-x-1 max-sm:pl-2">
        <span class="flex min-w-32 flex-1 items-center gap-2.5">
          <span
            aria-hidden="true"
            class="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link [&_svg]:size-4"
          >
            {#if status === "writing"}
              <Spinner size={16} class="[&_circle]:stroke-line-strong" />
            {:else}
              {#if icon}
                <Render node={icon} />
              {:else}
                <FileTextStrokeIcon />
              {/if}
            {/if}
          </span>
          <span class="flex min-w-0 flex-col">
            <span class="truncate text-small font-medium text-fg">{title}</span>
            <span role="status" class="truncate text-caption text-fg-muted">{status === "writing" ? l.writing : type}</span>
          </span>
        </span>
        <span class="flex shrink-0 items-center sm:gap-1">
          <BranchSwitcher index={version} count={versions} onIndexChange={setVersion} />
          {#if code !== undefined}
            <CopyButton text={code} label={l.copy} copiedLabel={l.copied} />
          {/if}
          {#if onDownload}
            <IconButton size="sm" aria-label={l.download} onclick={onDownload}>
              <DownloadSimpleStrokeIcon />
            </IconButton>
          {/if}
          {#if onExpandedChange}
            <IconButton size="sm" aria-label={expanded ? l.collapse : l.expand} onclick={() => setExpanded(!expanded)}>
              {#if expanded}
                <FullscreenExitStrokeIcon />
              {:else}
                <FullscreenEnterStrokeIcon />
              {/if}
            </IconButton>
          {/if}
          {#if onClose}
            <IconButton size="sm" aria-label={l.close} onclick={onClose}>
              <CancelStrokeIcon />
            </IconButton>
          {/if}
        </span>
        {#if both}
          <TabsPrimitive.List aria-label={l.view} class="inline-flex rounded-md bg-muted p-0.5">
            <TabsPrimitive.Trigger value="preview" class={tab}>
              <EyeStrokeIcon aria-hidden="true" class="max-sm:hidden" />
              {l.preview}
            </TabsPrimitive.Trigger>
            <TabsPrimitive.Trigger value="code" class={tab}>
              <CodeStrokeIcon aria-hidden="true" class="max-sm:hidden" />
              {l.code}
            </TabsPrimitive.Trigger>
          </TabsPrimitive.List>
        {/if}
      </header>
      {#if both}
        <TabsPrimitive.Content value="preview" class="min-h-0 flex-1 animate-fade-in overflow-auto focus-visible:-outline-offset-2">
          <Render node={preview} />
        </TabsPrimitive.Content>
        <TabsPrimitive.Content value="code" tabindex={-1} class="min-h-0 flex-1 animate-fade-in">
          {@render source()}
        </TabsPrimitive.Content>
      {:else}
        <div class="min-h-0 flex-1 overflow-auto">
          <Render node={preview ?? source} />
        </div>
      {/if}
    </section>
  {/snippet}
</TabsPrimitive.Root>
