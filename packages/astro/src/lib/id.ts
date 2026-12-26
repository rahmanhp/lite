import { createContext, useContext, useId as usePreactId } from "preact/compat";

/** The start of the ids in one island, so two of the same component on a page never share an id. */
export const IdPrefix = createContext("liteds");
/** The same id on the server and in the browser. */
export const useId = () => `${useContext(IdPrefix)}-${usePreactId()}`;
