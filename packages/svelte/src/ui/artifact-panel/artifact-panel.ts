import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = {
  preview: "Preview",
  code: "Code",
  view: "View",
  copy: "Copy",
  copied: "Copied",
  download: "Download",
  expand: "Full screen",
  collapse: "Exit full screen",
  close: "Close",
  writing: "Writing",
};

export type ArtifactPanelProps = Omit<HTMLAttributes<HTMLElement>, "title" | "children"> & {
  title: string;
  /** The kind of work, such as "Document" or "Web page". */
  type?: string;
  icon?: RenderNode;
  /** The finished work, as people will see it. */
  preview?: RenderNode;
  /** Its source. With both, Preview and Code show up as two views. */
  code?: string;
  /** Highlighted code, shown instead of the plain `code`. */
  codeView?: RenderNode;
  /** `writing` shows a spinner next to the type while the work comes in. */
  status?: "ready" | "writing";
  /** The version on screen, from 0, and how many there are. */
  version?: number;
  versions?: number;
  onVersionChange?: (version: number) => void;
  onDownload?: () => void;
  /** Shows Full screen when set. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Shows Close when set. */
  onClose?: () => void;
  labels?: Partial<typeof LABELS>;
};
