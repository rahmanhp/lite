import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/** The words in a piece of content, for a name that screen readers can say. */
export const plain = (children: ReactNode): string | undefined => {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map((child) => plain(child as ReactNode) ?? "").join("") || undefined;
  if (typeof children === "object" && children && "props" in children) return plain((children.props as { children?: ReactNode }).children);
  return undefined;
};

type Names = { name?: string; setName: (name?: string) => void };
const NameContext = createContext<Names | null>(null);

/** Lets a title inside give its words to the panel around it as the accessible name. */
export function Named({ children }: { children: (name: string | undefined) => ReactNode }) {
  const [name, setName] = useState<string>();
  const value = useMemo(() => ({ name, setName }), [name]);
  return <NameContext.Provider value={value}>{children(name)}</NameContext.Provider>;
}

/** For the title: the words of its content become the name. */
export function useTitle(children: ReactNode) {
  const setName = useContext(NameContext)?.setName;
  const text = plain(children);
  useEffect(() => {
    setName?.(text);
    return () => setName?.(undefined);
  }, [text, setName]);
}
