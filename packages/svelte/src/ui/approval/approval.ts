import { CancelStrokeIcon, CheckStrokeIcon, ShieldCheckStrokeIcon } from "@liteds/icons-svelte";
import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  once: "Allow once",
  always: "Always allow",
  deny: "Do not allow",
  approved: "Allowed",
  denied: "Not allowed",
};

export type ApprovalProps = Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> & {
  /** The action as a short question, such as "Send this email?". */
  title: string;
  /** Who or what it touches, and if it can be undone. */
  details?: string;
  /** Hides the buttons after an answer. */
  status?: "waiting" | "approved" | "denied";
  /** The line after an answer, such as "Allowed once, at 9:41". */
  result?: string;
  onAllow?: (scope: "once" | "always") => void;
  onDeny?: () => void;
  /** Set to false for actions that need a yes every time, such as a payment. */
  allowAlways?: boolean;
  labels?: Partial<typeof LABELS>;
};

export const TILES = {
  waiting: ["bg-warning-subtle text-warning", ShieldCheckStrokeIcon],
  approved: ["bg-success-subtle text-success", CheckStrokeIcon],
  denied: ["bg-muted text-fg-muted", CancelStrokeIcon],
} as const;
