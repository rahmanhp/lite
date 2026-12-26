import type { VariantProps } from "class-variance-authority";
import { createContext } from "@/lib/context";
import type { toggleGroupVariants } from "./toggle-group";

export type Size = VariantProps<typeof toggleGroupVariants>["size"];
export const SizeContext = createContext<Size>("md");
