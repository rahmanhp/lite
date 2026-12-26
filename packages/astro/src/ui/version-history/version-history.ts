import type { PickablePerson } from "../people-picker/people-picker";

export const LABELS = { history: "Version history", current: "Current", named: "Only named versions", restore: "Restore this version", none: "No named versions yet" };
export type Version = {
  id: string;
  /** As people read it: "9:41 AM". */
  time: string;
  dateTime?: string;
  /** Versions with the same day sit under one heading. */
  day?: string;
  authors: PickablePerson[];
  /** A name someone gave it, such as "Sent to the client". */
  name?: string;
  /** What changed, in a few words. */
  summary?: string;
};
