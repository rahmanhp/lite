import type { ComponentType } from "react";
import { agents } from "./agents";
import { basics } from "./basics";
import { chat } from "./chat";
import { blocks } from "./blocks";
import { charts } from "./charts";
import { data } from "./data";
import { effects } from "./effects";
import { inputs } from "./inputs";
import { navigation } from "./navigation";

/** An example of every component, by its file name. The gallery shows them and the tests render them. */
export const demos: Record<string, ComponentType> = { ...basics, ...chat, ...agents, ...inputs, ...navigation, ...data, ...charts, ...effects, ...blocks };
