import { booleanAttribute, Component, computed, input, linkedSignal, model, signal } from "@angular/core";
import { chevronRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement } from "@/lib/reactive";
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

/** Agents on screen, top to bottom, with the parent of each. */
function flatten(agents: readonly AgentNode[], closed: Set<string>, parent?: string): { agent: AgentNode; parent?: string }[] {
  return agents.flatMap((agent) => [
    { agent, parent },
    ...(agent.children?.length && !closed.has(agent.id) ? flatten(agent.children, closed, agent.id) : []),
  ]);
}

/** What every level of the tree shares. */
type Tree = {
  closed: Set<string>;
  value?: string;
  /** The one row that Tab stops at. */
  stop?: string;
  status: typeof WORK_STATUS_LABELS;
  pressable: boolean;
  focus: (id: string) => void;
  keydown: (event: KeyboardEvent, agent: AgentNode) => void;
  pick: (id: string) => void;
  toggle: (id: string, open: boolean) => void;
};

const isParent = (agent: AgentNode) => Boolean(agent.children?.length);

/** The agents of one parent; the agents they started are drawn by this same file. */
@Component({
  selector: "lite-subagent-tree-agents",
  host: { style: "display: contents" },
  imports: [Icon, StatusMark],
  template: `
    @for (agent of agents(); track agent.id; let i = $index) {
      <!-- The corner from the line of the parent to this row, and the line on to the next agent. -->
      <li
        role="none"
        [class]="
          cn(
            'relative animate-message-in',
            level() > 0 &&
              'pl-6 before:absolute before:top-0 before:left-0 before:h-5 before:w-4 before:rounded-bl-md before:border-b before:border-l before:border-line-strong after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-line-strong last:after:hidden'
          )
        "
      >
        <div
          role="treeitem"
          [attr.data-agent]="agent.id"
          [attr.aria-level]="level() + 1"
          [attr.aria-posinset]="i + 1"
          [attr.aria-setsize]="agents().length"
          [attr.aria-expanded]="isParent(agent) ? isOpen(agent) : undefined"
          [attr.aria-selected]="tree().value === agent.id"
          [attr.tabindex]="tree().stop === agent.id ? 0 : -1"
          [class]="
            cn(
              'flex min-h-10 items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors focus-visible:-outline-offset-2',
              tree().value === agent.id ? 'bg-muted' : 'hover:bg-surface',
              tree().pressable && 'cursor-pointer'
            )
          "
          (keydown)="tree().keydown($event, agent)"
          (focus)="tree().focus(agent.id)"
          (click)="tree().pick(agent.id)"
        >
          <span liteStatusMark [status]="agent.status ?? 'pending'"></span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-small font-medium text-fg"
              >{{ agent.name }}<span class="sr-only">, {{ tree().status[agent.status ?? "pending"] }}</span>
            </span>
            @if (agent.task) {
              <span [class]="cn('truncate text-caption', agent.status === 'error' ? 'text-danger' : 'text-fg-muted')">{{
                agent.task
              }}</span>
            }
          </span>
          @if (agent.time) {
            <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{ agent.time }}</span>
          }
          <!-- For the mouse only: with the keyboard, the arrow keys on the row do the same. -->
          @if (isParent(agent)) {
            <span
              data-slot="subagent-toggle"
              class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-line hover:text-fg"
              (click)="$event.stopPropagation(); tree().toggle(agent.id, !isOpen(agent))"
            >
              <svg
                [liteIcon]="chevronRightStrokeIcon"
                [class]="cn('size-3.5 transition-transform duration-(--duration-slow)', isOpen(agent) && 'rotate-90')"
              ></svg>
            </span>
          }
        </div>
        @if (isOpen(agent) && agent.children) {
          <ul role="group" class="ml-4.5">
            <lite-subagent-tree-agents [agents]="agent.children" [level]="level() + 1" [tree]="tree()" />
          </ul>
        }
      </li>
    }
  `,
})
class Agents {
  readonly agents = input.required<readonly AgentNode[]>();
  readonly level = input.required<number>();
  readonly tree = input.required<Tree>();
  protected isOpen(agent: AgentNode) {
    return isParent(agent) && !this.tree().closed.has(agent.id);
  }
  protected readonly cn = cn;
  protected readonly isParent = isParent;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
}

/**
 * An agent and the agents it started, as a tree. Lines join each agent to its parent; the state, the task and the time
 * are on one row. One Tab stop: the arrow keys move, open and close, and Enter picks an agent.
 */
@Component({
  selector: "[liteSubagentTree]",
  imports: [Agents],
  host: { "data-slot": "subagent-tree", role: "tree", "[attr.aria-label]": "ariaLabel() ?? l().tree", "[class]": "classes()" },
  template: ` <lite-subagent-tree-agents [agents]="agents()" [level]="0" [tree]="tree()" /> `,
})
export class SubagentTree {
  readonly agents = input.required<readonly AgentNode[]>();
  /** People can open an agent, which changes `value`. */
  readonly selectable = input(false, { transform: booleanAttribute });
  /** Id of the agent that is shown elsewhere on the page. */
  readonly value = model<string>();
  /** Ids that start closed. All others are open. */
  readonly defaultClosed = input<string[]>([]);
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly root = hostElement<HTMLUListElement>();
  protected readonly closed = linkedSignal(() => new Set(this.defaultClosed()));
  protected readonly active = signal<string | undefined>(undefined);
  protected readonly rows = computed(() => flatten(this.agents(), this.closed()));
  protected isShown(id?: string) {
    return this.rows().some((row) => row.agent.id === id);
  }
  protected readonly stop = computed(() => {
    const active = this.active();
    const value = this.value();
    return this.isShown(active) ? active : this.isShown(value) ? value : this.rows()[0]?.agent.id;
  });
  protected readonly toggle = (id: string, open: boolean) => {
    const next = new Set(this.closed());
    if (open) next.delete(id);
    else next.add(id);
    this.closed.set(next);
  };
  protected go(id?: string) {
    if (!id) return;
    this.active.set(id);
    this.root?.querySelector<HTMLElement>(`[data-agent="${CSS.escape(id)}"]`)?.focus();
  }
  protected readonly onKeyDown = (event: KeyboardEvent, agent: AgentNode) => {
    const at = this.rows().findIndex((row) => row.agent.id === agent.id);
    const parent = agent.children?.length;
    const open = !this.closed().has(agent.id);
    const keys: Record<string, () => void> = {
      ArrowDown: () => this.go(this.rows()[at + 1]?.agent.id),
      ArrowUp: () => this.go(this.rows()[at - 1]?.agent.id),
      Home: () => this.go(this.rows()[0]?.agent.id),
      End: () => this.go(this.rows()[this.rows().length - 1]?.agent.id),
      ArrowRight: () => parent && (open ? this.go(agent.children?.[0].id) : this.toggle(agent.id, true)),
      ArrowLeft: () => (parent && open ? this.toggle(agent.id, false) : this.go(this.rows()[at].parent)),
      Enter: () => this.value.set(agent.id),
      " ": () => this.value.set(agent.id),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    event.stopPropagation();
    keys[event.key]();
  };
  protected readonly tree = computed<Tree>(() => ({
    closed: this.closed(),
    value: this.value(),
    stop: this.stop(),
    status: this.l().status,
    pressable: Boolean(this.selectable()),
    focus: (id) => this.active.set(id),
    keydown: this.onKeyDown,
    pick: (id) => {
      this.active.set(id);
      this.value.set(id);
    },
    toggle: this.toggle,
  }));
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full rounded-lg border border-line bg-bg p-2 text-left", this.userClass()));
}
