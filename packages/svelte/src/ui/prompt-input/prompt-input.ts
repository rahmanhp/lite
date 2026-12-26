import type { HTMLFormAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import type { AttachmentStatus } from "../attachment";

export const LABELS = {
  field: "Message",
  placeholder: "Ask anything",
  add: "Add files",
  voice: "Voice",
  send: "Send",
  stop: "Stop",
};

export type PromptFile = {
  id: string;
  name: string;
  size?: number;
  /** Image to show as the thumbnail. */
  src?: string;
  /** Send stays off until every file is `ready`. */
  status?: AttachmentStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** The picked file, for the upload. */
  file?: File;
};

export type PromptInputProps = Omit<HTMLFormAttributes, "onsubmit" | "children" | "onpaste" | "ondrop"> & {
  /** The text. Clear it yourself once the message is really sent. */
  value: string;
  onValueChange?: (value: string) => void;
  files?: PromptFile[];
  /** Shows Add, and accepts dropped and pasted files. Called with the whole list after a change. */
  onFilesChange?: (files: PromptFile[]) => void;
  /** Called by Try again on a file that failed. */
  onFileRetry?: (file: PromptFile) => void;
  /** File types for the picker, such as "image/*,.pdf". */
  accept?: string;
  /** `writing` turns Send into Stop. People can already type the next message. */
  status?: "ready" | "writing";
  onSend?: () => void;
  onStop?: () => void;
  /** Shows Voice when set. */
  onVoice?: () => void;
  /** More controls after Add, such as Model Picker or Context Meter. */
  toolbar?: RenderNode;
  /** One line under the field, such as why the message cannot be sent. */
  message?: RenderNode;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** Eight lines of Body/Small (20px); then the text scrolls. */
export const MAX_HEIGHT = 160;
