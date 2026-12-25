export const LABELS = { conversation: "Conversation", latest: "Jump to latest" };

/** Space above the question that sits at the top (the padding of the list). */
export const GAP = 16;

export const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
