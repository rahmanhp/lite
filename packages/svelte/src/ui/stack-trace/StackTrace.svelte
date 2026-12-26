<script lang="ts">
  import { ChevronDownStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { CopyButton } from "../code-block";
  import { LABELS, parseStack, type StackFrame, type StackTraceProps } from "./stack-trace";

  /**
   * An error people can act on: its name and message, the code that failed, then the calls that led to it. Calls inside
   * packages are folded, so your own files stand out. It reads the plain text of `error.stack`.
   */
  let { ref = $bindable(null), stack, excerpt, onOpen, labels, class: className, ...rest }: WithRef<StackTraceProps, "section"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const { name, message, frames } = $derived(parseStack(stack));
  let open = $state.raw<number[]>([]);
  // Library calls next to each other become one row.
  const groups = $derived(
    frames.reduce<{ from: number; library: boolean; frames: StackFrame[] }[]>((list, frame, i) => {
      const last = list[list.length - 1];
      if (last && last.library === Boolean(frame.library)) last.frames.push(frame);
      else list.push({ from: i, library: Boolean(frame.library), frames: [frame] });
      return list;
    }, []),
  );
  const row = "flex w-full flex-wrap items-baseline justify-between gap-x-4 px-4 py-1.5 text-left font-mono text-caption";
</script>

{#snippet renderFrame(frame: StackFrame, i: number)}
  {@const place = `${frame.file.split("/").pop()}${frame.line ? `:${frame.line}` : ""}`}
  {#snippet content()}
    <span class={cn("wrap-anywhere", frame.library ? "text-fg-muted" : "font-medium text-fg")}>{frame.name ?? l.anonymous}</span>
    <span class={cn("wrap-anywhere", !frame.library && onOpen ? "text-link" : "text-fg-muted")}>
      {frame.file}{frame.line === undefined ? "" : `:${frame.line}`}{frame.column === undefined ? "" : `:${frame.column}`}
    </span>
  {/snippet}
  <li>
    {#if !frame.library && onOpen}
      <button
        type="button"
        title={l.open(place)}
        onclick={() => onOpen(frame)}
        class={cn(row, "cursor-pointer transition-colors hover:bg-surface focus-visible:-outline-offset-2")}
      >
        {@render content()}
      </button>
    {:else}
      <div class={row}>{@render content()}</div>
    {/if}
  </li>
{/snippet}

<!-- Outside of the `<pre>`, where Svelte would keep the line breaks of this file. -->
{#snippet codeLine(text: string, number: number, failedAt: number)}
  {@const failed = number === failedAt}
  <span class={cn("flex pr-4", failed && "bg-danger-subtle")}>
    <span
      aria-hidden="true"
      class={cn(
        "w-13 shrink-0 border-l-2 pr-3 text-right text-caption leading-5 tabular-nums select-none",
        failed ? "border-danger text-danger" : "border-transparent text-fg-muted",
      )}
    >
      {number}
    </span>
    <span class="text-fg">{text || " "}</span>
  </span>
{/snippet}

<section
  bind:this={ref}
  data-slot="stack-trace"
  aria-label={name}
  class={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <header class="flex items-start gap-3 py-3 pr-2 pl-4">
    <span aria-hidden="true" class="flex size-8 shrink-0 items-center justify-center rounded-md bg-danger-subtle text-danger">
      <WarningCircleStrokeIcon class="size-4" />
    </span>
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="text-caption font-medium text-danger">{name}</span>
      <span class="text-small font-medium wrap-anywhere whitespace-pre-line text-fg">{message}</span>
    </span>
    <CopyButton text={stack} label={l.copy} copiedLabel={l.copied} />
  </header>
  {#if excerpt}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      tabindex={0}
      role="group"
      aria-label={`${l.frames}, ${excerpt.line}`}
      class="overflow-x-auto border-t border-line bg-surface py-2 font-mono text-code focus-visible:-outline-offset-2"
    >
      <pre class="w-fit min-w-full">{#each excerpt.code.split("\n") as text, i}{@render codeLine(
            text,
            excerpt.start + i,
            excerpt.line,
          )}{/each}</pre>
    </div>
  {/if}
  {#if frames.length > 0}
    <ol role="list" aria-label={l.frames} class="border-t border-line py-1.5">
      {#each groups as group (group.from)}
        {#if !group.library}
          {#each group.frames as frame, i}
            {@render renderFrame(frame, group.from + i)}
          {/each}
        {:else}
          {@const shown = open.includes(group.from)}
          <li>
            <button
              type="button"
              aria-expanded={shown}
              onclick={() => (open = shown ? open.filter((from) => from !== group.from) : [...open, group.from])}
              class="flex w-full cursor-pointer items-center gap-1.5 px-4 py-1.5 text-left text-caption text-fg-muted transition-colors hover:bg-surface hover:text-fg focus-visible:-outline-offset-2"
            >
              {l.library(group.frames.length)}
              <ChevronDownStrokeIcon
                aria-hidden="true"
                class={cn("size-3 transition-transform duration-(--duration-slow)", shown && "rotate-180")}
              />
            </button>{#if shown}
              <ol class="animate-fade-in">
                {#each group.frames as frame, i}
                  {@render renderFrame(frame, group.from + i)}
                {/each}
              </ol>
            {/if}
          </li>
        {/if}
      {/each}
    </ol>
  {/if}
</section>
