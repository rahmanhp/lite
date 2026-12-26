import { useId, type ReactNode } from "react";
import { Defs, G, LinearGradient, Mask, RadialGradient, Rect, Stop } from "react-native-svg";

/** Where a background fades out: all around, or towards one side. */
export type Fade = "none" | "edges" | "top" | "right" | "bottom" | "left";

const WAY = { right: ["0", "0", "1", "0"], left: ["1", "0", "0", "0"], bottom: ["0", "0", "0", "1"], top: ["0", "1", "0", "0"] } as const;

/** Fades a drawing out. Use it inside an Svg. */
export function Faded({ fade, children }: { fade: Fade; children: ReactNode }) {
  // A `:` would break `url(#…)`.
  const id = useId().replace(/\W/g, "");
  if (fade === "none") return children;
  const stops = (from: string, to: string) => [<Stop key="a" offset={from} stopColor="#fff" />, <Stop key="b" offset={to} stopColor="#fff" stopOpacity="0" />];
  const [x1, y1, x2, y2] = fade === "edges" ? WAY.right : WAY[fade];
  return (
    <>
      <Defs>
        {fade === "edges" ? (
          <RadialGradient id={`g${id}`} cx="0.5" cy="0.5" rx="0.7" ry="0.7" fx="0.5" fy="0.5">
            {stops("0.2", "0.72")}
          </RadialGradient>
        ) : (
          <LinearGradient id={`g${id}`} x1={x1} y1={y1} x2={x2} y2={y2}>
            {stops("0.1", "0.9")}
          </LinearGradient>
        )}
        <Mask id={`m${id}`} x="0" y="0" width="100%" height="100%">
          <Rect width="100%" height="100%" fill={`url(#g${id})`} />
        </Mask>
      </Defs>
      <G mask={`url(#m${id})`}>{children}</G>
    </>
  );
}
