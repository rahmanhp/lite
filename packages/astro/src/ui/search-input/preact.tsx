/** @jsxImportSource preact */
import { cancelStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons";
import { useEffect, useRef } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, fieldText } from "../input-utils/input-utils";
import { type FieldInputProps, useControlled } from "../input-utils/preact";
import { Kbd } from "../kbd/preact";
import { Spinner } from "../spinner/preact";
import { LABELS } from "./search-input";

const MagnifyingStrokeIcon = createIcon(magnifyingStrokeIcon);
const CancelStrokeIcon = createIcon(cancelStrokeIcon);

export type SearchInputProps = FieldInputProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called by Enter. */
  onSearch?: (value: string) => void;
  size?: FieldSize;
  /** Turns the icon into a spinner while results load. */
  loading?: boolean;
  /** One key that moves the focus here from anywhere on the page, such as "/". Shown at the end while the field is empty. */
  shortcut?: string;
  labels?: Partial<typeof LABELS>;
};
/** A search field: Enter searches, Escape or the clear button empties it, and a key can bring people to it. */
export function SearchInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSearch,
  size = "md",
  loading = false,
  shortcut,
  labels,
  className,
  onKeyDown,
  ...props
}: SearchInputProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() !== shortcut.toLowerCase()) return;
      // Someone who is typing somewhere else means the letter, not the shortcut.
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, [contenteditable=true]")) return;
      event.preventDefault();
      field.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);

  return (
    <div data-slot="search-input" className={cn(fieldBox, fieldSizes[size], "gap-2 pr-1.5 pl-3", className)}>
      <span className="flex shrink-0 text-fg-muted">
        {loading ? <Spinner size={16} label={l.loading} /> : <MagnifyingStrokeIcon aria-hidden="true" className="size-4" />}
      </span>
      <input
        ref={field}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        aria-keyshortcuts={shortcut}
        onChange={(event) => setValue(event.currentTarget.value)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.isComposing) return;
          if (event.key === "Enter") onSearch?.(value);
          else if (event.key === "Escape" && value !== "") {
            // Keep a dialog around the field open: this Escape only empties the search.
            event.preventDefault();
            event.stopPropagation();
            setValue("");
          }
        }}
        className={cn(fieldText, "appearance-none [&::-webkit-search-cancel-button]:hidden")}
        {...props}
      />
      {value !== "" ? (
        <button
          type="button"
          aria-label={l.clear}
          disabled={props.disabled}
          onClick={() => {
            setValue("");
            field.current?.focus();
          }}
          className={cn(fieldAction, "animate-fade-in")}
        >
          <CancelStrokeIcon aria-hidden="true" />
        </button>
      ) : (
        shortcut && (
          <Kbd aria-hidden="true" className="pointer-coarse:hidden">
            {shortcut}
          </Kbd>
        )
      )}
    </div>
  );
}
