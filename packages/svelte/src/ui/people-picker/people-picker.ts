import type { FieldInputProps } from "../input-utils";

export type PickablePerson = {
  id: string;
  name: string;
  /** Second line, such as an email address or a team. */
  detail?: string;
  /** Picture. Without one, the initials are shown. */
  src?: string;
};

export const LABELS = {
  people: "People",
  empty: "No one found",
  remove: "Remove {name}",
  added: "{name} added",
  removed: "{name} removed",
};

export const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/);
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase();
};

export type PeoplePickerProps = FieldInputProps & {
  people: PickablePerson[];
  /** Ids of the chosen people. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** The most people to choose. With 1, a new choice replaces the old one. */
  max?: number;
  /** Called while people type, to load others from a server. Set `people` to the result. */
  onSearch?: (query: string) => void;
  labels?: Partial<typeof LABELS>;
};
