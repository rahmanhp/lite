export const LABELS = {
  versions: "Versions",
  previous: "Previous version",
  next: "Next version",
  /** The visible place. */
  place: (index: number, count: number) => `${index} of ${count}`,
  /** What screen readers hear after a change. */
  announce: (index: number, count: number) => `Version ${index} of ${count}`,
};
