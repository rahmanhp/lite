import { createContext } from "@/lib/context";
import type { Layout } from "./suggestions";

export const LayoutContext = createContext<Layout>("row");
