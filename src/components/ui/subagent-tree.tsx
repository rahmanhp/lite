"use client";

import { ChevronRightStrokeIcon } from "@liteds/icons-react";
import { useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { StatusMark, WORK_STATUS_LABELS, type WorkStatus } from "./status-mark";

const LABELS = { tree: "Agents", status: WORK_STATUS_LABELS };

export type AgentNode = {
  id: string;
  name: string;
  status?: WorkStatus;
  /** What it was asked to do, or what it does now. */
  task?: string;
  /** How long it has been running, such as "1m 12s". */
  time?: string;
  /** The agents it started. */
  children?: readonly AgentNode[];
};

export type SubagentTreeProps = Omit<ComponentProps<"ul">, "children" | "onSelect"> & {
  agents: readonly AgentNode[];
  /** Id of the agent that is shown elsewhere on the page. */
  value?: string;
  /** Called on a press or Enter. */
  onValueChange?: (id: string) => void;
  /** Ids that start closed. All others are open. */
  defaultClosed?: string[];
  labels?: Partial<typeof LABELS>;
};

/** Agents on screen, top to bottom, with the parent of each. */
function flatten(agents: readonly AgentNode[], closed: Set<string>, parent?: string): { agent: AgentNode; parent?: string }[] {
  return agents.flatMap((agent) => [
    { agent, parent },
    ...(agent.children?.length && !closed.has(agent.id) ? flatten(agent.children, closed, agent.id) : []),
  ]);
}

/**
 * An agent and the agents it started, as a tree. Lines join each agent to its parent; the state, the task and the time
 * are on one row. One Tab stop: the arrow keys move, open and close, and Enter picks an agent.
 */
export function SubagentTree({
  agents,
  value,
  onValueChange,
  defaultClosed = [],
  labels,
  className,
  ...props
}: SubagentTreeProps) {
  const l = { ...LABELS, ...labels };
  const root = useRef<HTMLUListElement>(null);
  const [closed, setClosed] = useState(() => new Set(defaultClosed));
  const [active, setActive] = useState<string>();
  const rows = flatten(agents, closed);
  const isShown = (id?: string) => rows.some((row) => row.agent.id === id);
  const stop = isShown(active) ? active : isShown(value) ? value : rows[0]?.agent.id;

  const toggle = (id: string, open: boolean) =>
    setClosed((now) => {
      const next = new Set(now);
      if (open) next.delete(id);
      else next.add(id);
      return next;
    });
  const go = (id?: string) => {
    if (!id) return;
    setActive(id);
    root.current?.querySelector<HTMLElement>(`[data-agent="${CSS.escape(id)}"]`)?.focus();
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
      Enter: () => onValueChange?.(agent.id),
      " ": () => onValueChange?.(agent.id),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    event.stopPropagation();
    keys[event.key]();
  };

  const renderItems = (list: readonly AgentNode[], level: number) =>
    list.map((agent, i) => {
      const status = agent.status ?? "pending";
      const parent = Boolean(agent.children?.length);
      const open = parent && !closed.has(agent.id);
      return (
        <li
          key={agent.id}
          role="none"
          className={cn(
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
            tabIndex={stop === agent.id ? 0 : -1}
            onKeyDown={(event) => onKeyDown(event, agent)}
            onFocus={(event) => {
              if (event.target === event.currentTarget) setActive(agent.id);
            }}
            onClick={() => {
              setActive(agent.id);
              onValueChange?.(agent.id);
            }}
            className={cn(
              "flex min-h-10 items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors focus-visible:-outline-offset-2",
              value === agent.id ? "bg-muted" : "hover:bg-surface",
              onValueChange && "cursor-pointer",
            )}
          >
            <StatusMark status={status} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-small font-medium text-fg">
                {agent.name}
                <span className="sr-only">, {l.status[status]}</span>
              </span>
              {agent.task && (
                <span className={cn("truncate text-caption", status === "error" ? "text-danger" : "text-fg-muted")}>{agent.task}</span>
              )}
            </span>
            {agent.time && <span className="shrink-0 text-caption text-fg-muted tabular-nums">{agent.time}</span>}
            {parent && (
              // For the mouse only: with the keyboard, the arrow keys on the row do the same.
              <span
                data-slot="subagent-toggle"
                onClick={(event) => {
                  event.stopPropagation();
                  toggle(agent.id, !open);
                }}
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-line hover:text-fg"
              >
                <ChevronRightStrokeIcon
                  aria-hidden="true"
                  className={cn("size-3.5 transition-transform duration-(--duration-slow)", open && "rotate-90")}
                />
              </span>
            )}
          </div>
          {open && agent.children && (
            <ul role="group" className="ml-4.5">
              {renderItems(agent.children, level + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul
      ref={root}
      data-slot="subagent-tree"
      role="tree"
      aria-label={l.tree}
      className={cn("w-full rounded-lg border border-line bg-bg p-2 text-left", className)}
      {...props}
    >
      {renderItems(agents, 0)}
    </ul>
  );
}
