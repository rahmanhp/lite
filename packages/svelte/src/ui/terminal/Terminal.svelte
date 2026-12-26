<script lang="ts">
  import { TerminalWindowStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { CopyButton } from "../code-block";
  import { StatusMark } from "../status-mark";
  import { ansi, LABELS, plain, type TerminalProps } from "./terminal";

  /**
   * The commands an agent runs and what they print. It follows new lines while the end is in view, and stays where the
   * reader is after scrolling up. A block cursor blinks while the last command runs.
   */
  let {
    ref = $bindable(null),
    title,
    entries,
    prompt = "$",
    labels,
    class: className,
    ...rest
  }: WithRef<TerminalProps, "section"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let view = $state<HTMLDivElement | null>(null);
  let following = true;
  const last = $derived(entries[entries.length - 1]);
  const running = $derived(last !== undefined && last.exitCode === undefined);
  const text = $derived(entries.map((entry) => `${prompt} ${entry.command}\n${plain(entry.output ?? "")}`.trimEnd()).join("\n"));
  $effect(() => {
    void text;
    untrack(() => {
      if (following && view) view.scrollTop = view.scrollHeight;
    });
  });
</script>

<section
  bind:this={ref}
  data-slot="terminal"
  aria-label={title ?? l.title}
  class={cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-surface text-left", className)}
  {...rest}
>
  <header class="flex h-10 shrink-0 items-center gap-2 border-b border-line pr-1 pl-3">
    <TerminalWindowStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
    <span class="min-w-0 flex-1 truncate text-caption font-medium text-fg">
      {title ?? l.title}
    </span>
    {#if last}
      <span class="flex shrink-0 items-center gap-1.5 text-caption text-fg-muted">
        <StatusMark status={running ? "running" : last.exitCode === 0 ? "done" : "error"} class="size-4" />
        <span role="status">{running ? l.running : l.done(last.exitCode ?? 0)}</span>
      </span>
    {/if}
    <CopyButton {text} label={l.copy} copiedLabel={l.copied} />
  </header>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    bind:this={view}
    role="region"
    aria-label={l.output}
    tabindex={0}
    onscroll={(event) => {
      const el = event.currentTarget;
      following = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    }}
    class="max-h-80 min-h-0 flex-1 overflow-y-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"
  >
    {#each entries as entry, i (entry.id)}
      <div class={cn(i > 0 && "mt-3")}>
        <p class="wrap-anywhere whitespace-pre-wrap">
          <span aria-hidden="true" class="text-link select-none">{prompt}{" "}</span><span class="font-medium">{entry.command}</span>
        </p>
        {#if entry.output}
          <pre class="mt-1 wrap-anywhere whitespace-pre-wrap">{#each ansi(entry.output) as part}<span class={part.class}>{part.text}</span
              >{/each}</pre>
        {/if}
      </div>
    {/each}
    {#if running}
      <span aria-hidden="true" class="mt-1 inline-block h-4 w-2 animate-blink bg-fg align-middle"></span>
    {/if}
  </div>
</section>
