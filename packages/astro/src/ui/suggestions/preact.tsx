/** @jsxImportSource preact */
import { arrowRightStrokeIcon } from "@liteds/icons";
import { createContext, useContext } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import type { Layout } from "./suggestions";

const ArrowRightStrokeIcon = createIcon(arrowRightStrokeIcon);

const LayoutContext = createContext<Layout>("row");
export type SuggestionsProps = ComponentProps<"ul"> & {
  /** Pills that wrap, or rows with a line between them. */
  layout?: Layout;
  /** Names the group, such as "Suggestions". */
  "aria-label": string;
};
/** Figma `Web / Suggestions`: prompts to start with or to go on with. They arrive one by one. */
export function Suggestions({ layout = "row", className, ...props }: SuggestionsProps) {
  return (
    <LayoutContext.Provider value={layout}>
      <ul
        data-slot="suggestions"
        role="list"
        className={cn(
          "w-full *:animate-suggestion-in *:nth-2:[animation-delay:60ms] *:nth-3:[animation-delay:120ms] *:nth-4:[animation-delay:180ms] motion-reduce:*:animate-none",
          layout === "row" ? "flex flex-wrap gap-2" : "flex flex-col divide-y divide-line",
          className,
        )}
        {...props}
      />
    </LayoutContext.Provider>
  );
}
export type SuggestionProps = Omit<ComponentProps<"button">, "onSelect" | "value"> & {
  /** Called with the prompt: `value`, or the text of the button. */
  onSelect?: (text: string) => void;
  /** The prompt to send when it is longer than the text on screen. */
  value?: string;
};
export function Suggestion({ onSelect, onClick, value, className, children, ...props }: SuggestionProps) {
  const list = useContext(LayoutContext) === "list";
  return (
    <li className={cn("min-w-0", !list && "max-w-full")}>
      <button
        type="button"
        data-slot="suggestion"
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) onSelect?.(value ?? event.currentTarget.textContent ?? "");
        }}
        className={cn(
          "flex cursor-pointer items-center text-left text-small text-fg transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50",
          list ? "min-h-10 w-full gap-3 px-1 py-2" : "min-h-8 max-w-full rounded-full border border-line px-3 py-1",
          className,
        )}
        {...props}
      >
        {list && <ArrowRightStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />}
        {children}
      </button>
    </li>
  );
}
