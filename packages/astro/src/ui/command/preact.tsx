/** @jsxImportSource preact */
import { magnifyingStrokeIcon } from "@liteds/icons";
import { createContext, useContext, useEffect, useLayoutEffect, useRef } from "preact/compat";
import { command, type CommandFilter } from "@/lib/browser/command";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { menuItem, menuSeparator } from "../overlay-styles/overlay-styles";
import { GROUP_HEADING } from "./command";

const MagnifyingStrokeIcon = createIcon(magnifyingStrokeIcon);

const Ids = createContext({ input: "", list: "" });

export type CommandProps = ComponentProps<"div"> & {
  /** Names the search field for screen readers. */
  label?: string;
  /** Decides which items fit what was typed. By default every word has to be in the item. */
  filter?: CommandFilter;
  /** Turn it off when the results are already filtered, on a server for example. */
  shouldFilter?: boolean;
};

/** The search without a look: Command and Combobox are built on it. */
export function CommandRoot({ label, filter, shouldFilter = true, children, ref: _, ...props }: CommandProps) {
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const latest = useRef({ filter, shouldFilter });
  latest.current = { filter, shouldFilter };
  const search = useRef<ReturnType<typeof command>>(null);
  useEffect(() => {
    search.current = command(root.current!, { filter: () => latest.current.filter, shouldFilter: () => latest.current.shouldFilter });
    return () => search.current?.stop();
  }, []);
  useLayoutEffect(() => search.current?.refresh(), [filter, shouldFilter]);
  return (
    <div ref={root} {...props}>
      {label && (
        <label htmlFor={`${id}-input`} className="sr-only">
          {label}
        </label>
      )}
      <Ids.Provider value={{ input: `${id}-input`, list: `${id}-list` }}>{children}</Ids.Provider>
    </div>
  );
}

export type CommandSearchProps = Omit<ComponentProps<"input">, "onChange" | "value"> & { value?: string; onValueChange?: (query: string) => void };
export function CommandSearch({ onValueChange, ...props }: CommandSearchProps) {
  const ids = useContext(Ids);
  return (
    <input
      type="text"
      role="combobox"
      id={ids.input}
      data-command-input=""
      autoComplete="off"
      autoCorrect="off"
      spellcheck={false}
      aria-autocomplete="list"
      aria-expanded={true}
      aria-controls={ids.list}
      {...(props as object)}
      onChange={(event) => onValueChange?.(event.currentTarget.value)}
    />
  );
}
export function CommandOptions({ label = "Suggestions", ...props }: ComponentProps<"div"> & { label?: string }) {
  return <div data-command-list="" role="listbox" id={useContext(Ids).list} tabIndex={-1} aria-label={label} {...props} />;
}
export type CommandOptionProps = Omit<ComponentProps<"div">, "onSelect"> & {
  /** What the search looks at. The words in the item when left out. */
  value?: string;
  disabled?: boolean;
  /** A press, or Enter while it is highlighted. */
  onSelect?: () => void;
};
export function CommandOption({ value, disabled, onSelect, ...props }: CommandOptionProps) {
  return <div role="option" data-value={value} aria-disabled={disabled} data-disabled={disabled} {...props} onClick={() => !disabled && onSelect?.()} />;
}

/** Figma `Web / Command`: search field over grouped results (Results or Empty); filters as you type. */
export function Command({ className, ...props }: CommandProps) {
  return <CommandRoot data-slot="command" className={cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-fg shadow-md", className)} {...props} />;
}

/** The 48px search row; give it an `aria-label` or a visible label. */
export function CommandInput({ className, ...props }: CommandSearchProps) {
  return (
    <div data-slot="command-input" className="flex h-12 items-center gap-2.5 border-b border-line px-4">
      <MagnifyingStrokeIcon aria-hidden="true" className="size-4.5 shrink-0 text-fg-muted" />
      <CommandSearch className={cn("h-full w-full min-w-0 bg-transparent text-body outline-none placeholder:text-fg-subtle", className)} {...props} />
    </div>
  );
}

export function CommandList({ className, ...props }: ComponentProps<typeof CommandOptions>) {
  return <CommandOptions data-slot="command-list" className={cn("max-h-75 overflow-y-auto bg-bg px-1 pt-1 pb-2", className)} {...props} />;
}

/** Shown when nothing fits what was typed. */
export function CommandEmpty({ className, ...props }: ComponentProps<"div">) {
  return <div data-command-empty="" role="presentation" hidden style={{ display: "none" }} className={cn("py-8 text-center text-small text-fg-muted", className)} {...props} />;
}

/** A group with its Caption label (`heading`). It hides when none of its items fit. */
export function CommandGroup({ className, heading, children, ...props }: ComponentProps<"div"> & { heading?: Content }) {
  const id = useId();
  return (
    <div data-command-group="" role="presentation" className={cn("flex flex-col gap-0.5", className)} {...props}>
      {heading && (
        <div id={id} aria-hidden="true" className={GROUP_HEADING}>
          {heading}
        </div>
      )}
      <div role="group" aria-labelledby={heading ? id : undefined}>
        {children}
      </div>
    </div>
  );
}

export function CommandItem({ className, ...props }: CommandOptionProps) {
  return <CommandOption data-slot="command-item" className={cn(menuItem, "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50", className)} {...props} />;
}

/** Decorative: a listbox may only hold options and groups, so the line is hidden from assistive tech. */
export function CommandSeparator({ className, ...props }: ComponentProps<"div">) {
  return <div data-command-separator="" aria-hidden="true" className={cn(menuSeparator, "mx-0 my-1", className)} {...props} />;
}

export function CommandShortcut({ className, ...props }: ComponentProps<"span">) {
  return <span aria-hidden="true" className={cn("ml-auto pl-4 text-caption text-fg-muted", className)} {...props} />;
}
