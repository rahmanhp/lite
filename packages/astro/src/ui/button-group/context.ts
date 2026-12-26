import type { VariantProps } from "class-variance-authority";
import { createContext } from "@/lib/context";
import type { buttonGroupVariants } from "./button-group";

export const SizeContext = createContext<VariantProps<typeof buttonGroupVariants>["size"]>("md");
