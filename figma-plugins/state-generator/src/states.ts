export const STATES = ["Hover", "Pressed", "Disabled", "Focus"] as const;

/** A variant name (`Size=md, State=Hover`) from its properties, with State set (added last when new). */
export function variantName(props: Record<string, string>, state: string) {
  const key = Object.keys(props).find((k) => k.toLowerCase() === "state") ?? "State";
  return Object.entries({ ...props, [key]: state })
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");
}

/** The states a set already has, read from its variant names. */
export function existingStates(names: string[]) {
  const found = new Set<string>();
  for (const name of names) {
    const match = /(?:^|,\s*)state=([^,]+)/i.exec(name);
    if (match) found.add(match[1].trim().toLowerCase());
  }
  return found;
}
