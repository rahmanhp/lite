import { CancelStrokeIcon, CheckStrokeIcon, ShieldCheckStrokeIcon } from "@liteds/icons-vue";

export const LABELS = {
  once: "Allow once",
  always: "Always allow",
  deny: "Do not allow",
  approved: "Allowed",
  denied: "Not allowed",
};

export const TILES = {
  waiting: ["bg-warning-subtle text-warning", ShieldCheckStrokeIcon],
  approved: ["bg-success-subtle text-success", CheckStrokeIcon],
  denied: ["bg-muted text-fg-muted", CancelStrokeIcon],
} as const;
