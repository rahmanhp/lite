export const LABELS = {
  thinking: "Thinking",
  /** Without `seconds`, the label only says that it is done. */
  done: (seconds?: number) =>
    seconds === undefined ? "Thought about it" : seconds === 1 ? "Thought for 1 second" : `Thought for ${seconds} seconds`,
};
