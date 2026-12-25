export const LABELS = { people: "People to mention" };

/** Text box and the copy behind it: the same type, padding and wrapping, so the marks sit under the words. */
export const TEXT = "col-start-1 row-start-1 w-full min-w-0 px-3 py-2 text-small wrap-anywhere whitespace-pre-wrap";

export const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
