import { Popover as PopoverPrimitive } from "bits-ui";
import { createContext } from "@/lib/context";

export const PopoverTrigger = PopoverPrimitive.Trigger;

export const PopoverClose = PopoverPrimitive.Close;

/** The element that the panel stands next to, when that is not the trigger. */
export const AnchorContext = createContext<{ element: HTMLElement | null }>({ element: null });
