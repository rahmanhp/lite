<script lang="ts">
  import { ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { StatusMark } from "../status-mark";
  import { type AgentNode, flatten, LABELS, type SubagentTreeProps } from "./subagent-tree";

  /**
   * An agent and the agents it started, as a tree. Lines join each agent to its parent; the state, the task and the time
   * are on one row. One Tab stop: the arrow keys move, open and close, and Enter picks an agent.
   */
  let { agents, onValueChange, defaultClosed = [], labels, class: className, value = $bindable(), ...rest }: SubagentTreeProps = $props();

  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  let root = $state<HTMLUListElement | null>(null);
  let closed = $state.raw(untrack(() => new Set(defaultClosed)));
  let active = $state<string>();
  const rows = $derived(flatten(agents, closed));
  const isShown = (id?: string) => rows.some((row) => row.agent.id === id);
  const stop = $derived(isShown(active) ? active : isShown(value) ? value : rows[0]?.agent.id);
  const toggle = (id: string, open: boolean) =>
    (closed = ((now) => {
      const next = new Set(now);
      if (open) next.delete(id);
      else next.add(id);
      return next;
    })(closed));
  const go = (id?: string) => {
    if (!id) return;
    active = id;
    root?.querySelector<HTMLElement>(`[data-agent="${CSS.escape(id)}"]`)?.focus();
  };
  const onKeyDown = (event: KeyboardEvent, agent: AgentNode) => {
    const at = rows.findIndex((row) => row.agent.id === agent.id);
    const parent = agent.children?.length;
    const open = !closed.has(agent.id);
    const keys: Record<string, () => void> = {
      ArrowDown: () => go(rows[at + 1]?.agent.id),
      ArrowUp: () => go(rows[at - 1]?.agent.id),
      Home: () => go(rows[0]?.agent.id),
      End: () => go(rows[rows.length - 1]?.agent.id),
      ArrowRight: () => parent && (open ? go(agent.children?.[0].id) : toggle(agent.id, true)),
      ArrowLeft: () => (parent && open ? toggle(agent.id, false) : go(rows[at].parent)),
      Enter: () => setValue(agent.id),
      " ": () => setValue(agent.id),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    event.stopPropagation();
    keys[event.key]();
  };
</script>

{#snippet renderItems(list: readonly AgentNode[], level: number)}
  {#each list as agent, i (agent.id)}
    {@const status = agent.status ?? "pending"}
    {@const parent = Boolean(agent.children?.length)}
    {@const open = parent && !closed.has(agent.id)}
    <li
      role="none"
      class={cn(
        "relative animate-message-in",
        // The corner from the line of the parent to this row, and the line on to the next agent.
        level > 0 &&
          "pl-6 before:absolute before:top-0 before:left-0 before:h-5 before:w-4 before:rounded-bl-md before:border-b before:border-l before:border-line-strong after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-line-strong last:after:hidden",
      )}
    >
      <div
        role="treeitem"
        data-agent={agent.id}
        aria-level={level + 1}
        aria-posinset={i + 1}
        aria-setsize={list.length}
        aria-expanded={parent ? open : undefined}
        aria-selected={value === agent.id}
        tabindex={stop === agent.id ? 0 : -1}
        onkeydown={(event) => onKeyDown(event, agent)}
        onfocusin={(event) => {
          if (event.target === event.currentTarget) active = agent.id;
        }}
        onclick={() => {
          active = agent.id;
          setValue(agent.id);
        }}
        class={cn(
          "flex min-h-10 items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors focus-visible:-outline-offset-2",
          value === agent.id ? "bg-muted" : "hover:bg-surface",
          onValueChange && "cursor-pointer",
        )}
      >
        <StatusMark {status} />
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="truncate text-small font-medium text-fg">{agent.name}<span class="sr-only">, {l.status[status]}</span></span>
          {#if agent.task}
            <span class={cn("truncate text-caption", status === "error" ? "text-danger" : "text-fg-muted")}>{agent.task}</span>
          {/if}
        </span>
        {#if agent.time}
          <span class="shrink-0 text-caption text-fg-muted tabular-nums">{agent.time}</span>
        {/if}
        {#if parent}
          <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
          <span
            data-slot="subagent-toggle"
            onclick={(event) => {
              event.stopPropagation();
              toggle(agent.id, !open);
            }}
            class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-line hover:text-fg"
          >
            <ChevronRightStrokeIcon
              aria-hidden="true"
              class={cn("size-3.5 transition-transform duration-(--duration-slow)", open && "rotate-90")}
            />
          </span>
        {/if}
      </div>
      {#if open && agent.children}
        <ul role="group" class="ml-4.5">
          {@render renderItems(agent.children, level + 1)}
        </ul>
      {/if}
    </li>
  {/each}
{/snippet}

<ul
  bind:this={root}
  data-slot="subagent-tree"
  role="tree"
  aria-label={l.tree}
  class={cn("w-full rounded-lg border border-line bg-bg p-2 text-left", className)}
  {...rest}
>
  {@render renderItems(agents, 0)}
</ul>
