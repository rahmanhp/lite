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

/** Eight lines of Body/Small (20px); then the text scrolls. */
export const MAX_HEIGHT = 160;

let count = 0;
export const nextCount = () => (count += 1);
