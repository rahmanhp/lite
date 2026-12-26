import type { HTMLAttributes } from "svelte/elements";
import { WORK_STATUS_LABELS, type WorkStatus } from "../status-mark";

export const LABELS = { tree: "Agents", status: WORK_STATUS_LABELS };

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

export type SubagentTreeProps = Omit<HTMLAttributes<HTMLUListElement>, "children" | "onselect"> & {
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
export function flatten(agents: readonly AgentNode[], closed: Set<string>, parent?: string): { agent: AgentNode; parent?: string }[] {
  return agents.flatMap((agent) => [
    { agent, parent },
    ...(agent.children?.length && !closed.has(agent.id) ? flatten(agent.children, closed, agent.id) : []),
  ]);
}
