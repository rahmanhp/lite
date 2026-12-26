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
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1]![0] : ""}`.toUpperCase();
};
