/** Where a background fades out: all around, or towards one side. */
export type Fade = "none" | "edges" | "top" | "right" | "bottom" | "left";

export function fadeMask(fade: Fade) {
  if (fade === "none") return undefined;
  if (fade === "edges") return "radial-gradient(ellipse at center, #000 20%, transparent 72%)";
  return `linear-gradient(to ${fade}, #000 10%, transparent 90%)`;
}
