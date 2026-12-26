import { createContext } from "@/lib/context";
import type { TabsStyle } from "./tabs";

export const StyleContext = createContext<TabsStyle>("line");
