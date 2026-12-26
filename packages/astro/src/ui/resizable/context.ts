import { createContext } from "@/lib/context";

export const GroupContext = createContext<"horizontal" | "vertical">("horizontal");
