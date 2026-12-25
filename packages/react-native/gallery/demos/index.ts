import type { ComponentType } from "react";
import { basics } from "./basics";

/** An example of every component, by its file name. The gallery shows them and the tests render them. */
export const demos: Record<string, ComponentType> = { ...basics };
