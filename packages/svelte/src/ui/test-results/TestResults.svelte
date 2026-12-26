<script lang="ts">
  import { ArrowClockwiseStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import { StatusMark } from "../status-mark";
  import { BAR, formatTime, LABELS, MARKS, ORDER, type TestResultsProps, type TestStatus } from "./test-results";

  /**
   * How a test run went: one sentence, a bar with the share of each result, and the tests by file. Failed tests open to
   * their error. The filters only show up for results that exist.
   */
  let { ref = $bindable(null), suites, onRerun, labels, class: className, ...rest }: WithRef<TestResultsProps, "section"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const tests = $derived(suites.flatMap((suite) => suite.tests));
  const count = (status: TestStatus) => tests.filter((test) => test.status === status).length;
  let filter = $state<TestStatus | "all">("all");
  let toggled = $state.raw<Record<string, boolean>>({});
  const firstFailed = $derived(tests.find((test) => test.status === "failed")?.id);
  const failed = $derived(count("failed"));
  const running = $derived(count("running"));
  const present = $derived(ORDER.filter((status) => count(status) > 0));
  // A filter without tests, after a new run, falls back to all.
  const shown = $derived(filter === "all" || present.includes(filter) ? filter : "all");
  const time = $derived(tests.reduce((sum, test) => sum + (test.time ?? 0), 0));
</script>

<section
  bind:this={ref}
  data-slot="test-results"
  aria-label={l.title}
  class={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <header class="flex flex-col gap-3 p-4">
    <div class="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-2">
      <StatusMark status={running ? "running" : failed ? "error" : "done"} />
      <p role="status" class="text-small font-medium text-fg">{l.summary(failed, running, tests.length)}</p>
      {#if time > 0}
        <span class="text-caption text-fg-muted tabular-nums">{formatTime(time)}</span>
      {/if}
      {#if onRerun && failed > 0 && running === 0}
        <Button size="sm" variant="secondary" onclick={onRerun} class="ml-auto">
          <ArrowClockwiseStrokeIcon aria-hidden="true" />
          {l.rerun}
        </Button>
      {/if}
    </div>
    <div aria-hidden="true" class="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
      {#each ORDER as status (status)}
        <span
          class={cn("h-full transition-[flex-grow] duration-(--duration-slower)", BAR[status], count(status) === 0 && "-mr-0.5")}
          style:flex-grow={count(status)}
          style:flex-basis={0}
        ></span>
      {/each}
    </div>
    {#if present.length > 1}
      <div role="group" aria-label={l.show} class="flex flex-wrap gap-1.5">
        {#each ["all", ...present] as const as status (status)}
          <button
            type="button"
            aria-pressed={shown === status}
            onclick={() => (filter = status)}
            class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-line px-2.5 text-caption text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-pressed:border-transparent aria-pressed:bg-inverse aria-pressed:text-bg"
          >
            {l[status]}
            <span class="tabular-nums">{status === "all" ? tests.length : count(status)}</span>
          </button>
        {/each}
      </div>
    {/if}
  </header>
  {#each suites as suite (suite.name)}
    {@const list = suite.tests.filter((test) => shown === "all" || test.status === shown)}
    {#if !(list.length === 0)}
      <div class="border-t border-line py-2">
        <p class="px-4 py-1 font-mono text-caption wrap-anywhere text-fg-muted">{suite.name}</p>
        <ul role="list">
          {#each list as test (test.id)}
            {@const open = toggled[test.id] ?? test.id === firstFailed}
            {#snippet row()}
              <StatusMark status={MARKS[test.status]} label={l[test.status]} />
              <span class="min-w-0 flex-1 text-small text-fg">
                {test.name}
              </span>
              {#if test.time !== undefined}
                <span class="shrink-0 text-caption text-fg-muted tabular-nums">{formatTime(test.time)}</span>
              {/if}
            {/snippet}
            {@const line = "flex w-full items-center gap-3 px-4 py-1.5 text-left"}
            <li>
              {#if test.error}
                <button
                  type="button"
                  aria-expanded={open}
                  onclick={() => (toggled = { ...toggled, [test.id]: !open })}
                  class={cn(line, "cursor-pointer transition-colors hover:bg-surface focus-visible:-outline-offset-2")}
                >
                  {@render row()}<ChevronRightStrokeIcon
                    aria-hidden="true"
                    class={cn("size-3.5 shrink-0 text-fg-muted transition-transform duration-(--duration-slow)", open && "rotate-90")}
                  />
                </button>
                {#if open}
                  <pre
                    class="mt-1 mr-4 mb-2 ml-12 animate-fade-in rounded-md bg-danger-subtle px-3 py-2 font-mono text-caption wrap-anywhere whitespace-pre-wrap text-fg"><Render
                      node={test.error}
                    /></pre>
                {/if}
              {:else}
                <div class={line}>{@render row()}</div>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    {/if}
  {/each}
</section>
