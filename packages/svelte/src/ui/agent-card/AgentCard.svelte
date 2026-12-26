<script lang="ts">
  import { RobotStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { type AgentCardProps, BADGE, LABELS } from "./agent-card";

  /**
   * One agent: who it is, what it is for and what it does now. While it works, its dot sends out a ring and the activity
   * line shimmers. The state is always written in words.
   */
  let {
    ref = $bindable(null),
    name,
    role,
    icon,
    status = "pending",
    activity,
    tools = [],
    facts = [],
    actions,
    labels,
    class: className,
    ...rest
  }: WithRef<AgentCardProps, "article"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const working = $derived(status === "running");
</script>

<article
  bind:this={ref}
  data-slot="agent-card"
  data-status={status}
  aria-label={name}
  class={cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-left", className)}
  {...rest}
>
  <header class="flex items-start gap-3">
    <span
      aria-hidden="true"
      class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-fg [&_img]:size-full [&_img]:object-cover [&_svg]:size-5"
    >
      {#if icon}
        <Render node={icon} />
      {:else}
        <RobotStrokeIcon />
      {/if}
    </span>
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="truncate text-small font-medium text-fg">{name}</span>
      {#if role}
        <span class="text-caption text-fg-muted"><Render node={role} /></span>
      {/if}
    </span>
    <span
      role="status"
      class={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-caption font-medium transition-colors",
        BADGE[status],
      )}
    >
      <span aria-hidden="true" class="relative flex size-1.5">
        {#if working}
          <span class="absolute inset-0 animate-ping rounded-full bg-current"></span>
        {/if}
        <span class="relative size-1.5 rounded-full bg-current"></span>
      </span>
      {l.status[status]}
    </span>
  </header>
  {#if activity}
    <p class={cn("text-small", status === "error" ? "text-danger" : "text-fg-muted")}>
      {#if working}
        <span class="animate-shimmer bg-shimmer"><Render node={activity} /></span>
      {:else}
        <Render node={activity} />
      {/if}
    </p>
  {/if}
  {#if tools.length > 0}
    <ul role="list" aria-label={l.tools} class="flex flex-wrap gap-1.5">
      {#each tools as tool (tool)}
        <li class="rounded-sm bg-muted px-1.5 py-0.5 text-caption text-fg-muted">{tool}</li>
      {/each}
    </ul>
  {/if}
  {#if facts.length > 0 || actions}
    <footer class="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-3">
      {#if facts.length > 0}
        <dl class="flex flex-wrap gap-x-5 gap-y-1.5">
          {#each facts as fact (fact.label)}
            <div class="flex flex-col">
              <dt class="text-caption text-fg-muted">{fact.label}</dt>
              <dd class="text-caption font-medium text-fg tabular-nums"><Render node={fact.value} /></dd>
            </div>
          {/each}
        </dl>
      {/if}
      {#if actions}
        <div class="ml-auto flex items-center gap-2">
          <Render node={actions} />
        </div>
      {/if}
    </footer>
  {/if}
</article>
