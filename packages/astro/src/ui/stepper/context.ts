import { createContext } from "@/lib/context";

/** The steps count themselves, so each one but the first can draw the line that leads to it. */
export const StepperContext = createContext({ vertical: false, steps: 0 });
