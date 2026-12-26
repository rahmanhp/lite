import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { agentDemo } from "@/content/agent-demo";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";

/** Working demos of the effect and landing page components, for the docs pages and the component preview. */
export const pictures = agentDemo.images.items;

/* eslint-disable-next-line @next/next/no-img-element -- small drawings in the page itself */
export { picture, person } from "./icons.svelte";

export const BIG = "text-display-section-mobile text-balance sm:text-display-section-tablet";

export const SQUARES = [
  [4, 1],
  [9, 0],
  [17, 2],
  [3, 4],
  [12, 5],
  [7, 6],
  [15, 5],
] as const;
