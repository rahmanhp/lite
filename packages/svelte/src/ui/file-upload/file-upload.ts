import type { Snippet } from "svelte";
import type { HTMLAttributes, HTMLInputAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type FileUploadProps = Omit<HTMLInputAttributes, "type" | "children" | "title"> & {
  /** Main line, such as "Drop files here or browse". */
  title: RenderNode;
  /** Accepted types and size, such as "PNG, JPG or PDF, up to 10 MB". */
  hint?: RenderNode;
  onFiles?: (files: File[]) => void;
  /** Files being uploaded, under the drop area (FileUploadItem). */
  children?: Snippet;
  class?: string;
};

export type FileUploadItemProps = HTMLAttributes<HTMLDivElement> & {
  name: string;
  /** Size or status after the name, such as "2.4 MB". */
  detail?: string;
  /** 0 to 100 while uploading; leave out when done. */
  progress?: number;
  onRemove?: () => void;
  removeLabel?: string;
};
